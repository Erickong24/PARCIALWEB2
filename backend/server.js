import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { query, initDatabase } from './db.js';
import { authenticateToken, authorizeRoles } from './middleware/auth.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'sportreserve_super_secret_key_123';

// Middlewares
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Inicializar la base de datos
initDatabase();

// --- 🔑 RUTAS DE AUTENTICACIÓN ---

// Registro de usuarios
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role, phone } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'Todos los campos obligatorios deben ser proporcionados.' });
  }

  try {
    // Verificar si el usuario ya existe
    const existingUser = await query.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'El correo electrónico ya está registrado.' });
    }

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);
    const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0D8ABC&color=fff`;

    // Insertar en la base de datos (SQL)
    const result = await query.run(`
      INSERT INTO users (name, email, password, role, phone, avatar)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [name, email, hashedPassword, role, phone || null, avatar]);

    // Generar token JWT
    const token = jwt.sign({ id: result.id, email, role }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      token,
      user: { id: result.id, name, email, role, phone, avatar }
    });
  } catch (err) {
    console.error('Error al registrar usuario:', err);
    res.status(500).json({ error: 'Error interno del servidor al registrar.' });
  }
});

// Login de usuarios
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'El correo y la contraseña son obligatorios.' });
  }

  try {
    // Buscar usuario en la base de datos (SQL)
    const user = await query.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    // Verificar contraseña
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    // Generar token JWT
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar
      }
    });
  } catch (err) {
    console.error('Error al iniciar sesión:', err);
    res.status(500).json({ error: 'Error interno del servidor al iniciar sesión.' });
  }
});

// Obtener perfil actual
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await query.get('SELECT id, name, email, role, phone, avatar FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }
    res.json(user);
  } catch (err) {
    console.error('Error al obtener perfil:', err);
    res.status(500).json({ error: 'Error al procesar el perfil.' });
  }
});

// --- 🏟️ RUTAS DE CANCHAS ---

// Obtener todas las canchas (con filtro opcional de tipo)
app.get('/api/courts', async (req, res) => {
  const { type } = req.query;

  try {
    let courts;
    if (type && type !== 'Todos') {
      courts = await query.all('SELECT * FROM courts WHERE type = ?', [type]);
    } else {
      courts = await query.all('SELECT * FROM courts');
    }

    // Parsear features de JSON string a array
    const formattedCourts = courts.map(c => ({
      ...c,
      features: c.features ? JSON.parse(c.features) : [],
      available: c.available === 1
    }));

    res.json(formattedCourts);
  } catch (err) {
    console.error('Error al consultar canchas:', err);
    res.status(500).json({ error: 'Error interno al consultar las canchas.' });
  }
});

// Obtener una cancha específica por id
app.get('/api/courts/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const court = await query.get('SELECT * FROM courts WHERE id = ?', [id]);
    if (!court) {
      return res.status(404).json({ error: 'Cancha no encontrada.' });
    }

    res.json({
      ...court,
      features: court.features ? JSON.parse(court.features) : [],
      available: court.available === 1
    });
  } catch (err) {
    console.error('Error al obtener la cancha:', err);
    res.status(500).json({ error: 'Error al consultar la cancha.' });
  }
});

// Crear una cancha (Solo dueños y administradores)
app.post('/api/courts', authenticateToken, authorizeRoles('owner', 'admin'), async (req, res) => {
  const { name, type, location, pricePerHour, image, features } = req.body;
  const ownerId = req.user.id; // dueños solo pueden crear canchas bajo su id

  if (!name || !type || !location || !pricePerHour) {
    return res.status(400).json({ error: 'Faltan campos obligatorios.' });
  }

  try {
    const defaultImage = "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";
    const featuresStr = features ? JSON.stringify(features) : '[]';

    const result = await query.run(`
      INSERT INTO courts (name, type, location, pricePerHour, rating, image, features, ownerId, available)
      VALUES (?, ?, ?, ?, 5.0, ?, ?, ?, 1)
    `, [name, type, location, pricePerHour, image || defaultImage, featuresStr, ownerId]);

    res.status(201).json({
      id: result.id,
      name,
      type,
      location,
      pricePerHour,
      rating: 5.0,
      image: image || defaultImage,
      features: features || [],
      ownerId,
      available: true
    });
  } catch (err) {
    console.error('Error al crear cancha:', err);
    res.status(500).json({ error: 'Error interno al crear la cancha.' });
  }
});

// Editar una cancha
app.put('/api/courts/:id', authenticateToken, authorizeRoles('owner', 'admin'), async (req, res) => {
  const { id } = req.params;
  const { name, type, location, pricePerHour, image, features, available } = req.body;

  try {
    // Validar propiedad de la cancha si es dueño
    const court = await query.get('SELECT * FROM courts WHERE id = ?', [id]);
    if (!court) {
      return res.status(404).json({ error: 'Cancha no encontrada.' });
    }

    if (req.user.role === 'owner' && court.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'No tienes permiso para editar esta cancha.' });
    }

    const nameVal = name !== undefined ? name : court.name;
    const typeVal = type !== undefined ? type : court.type;
    const locVal = location !== undefined ? location : court.location;
    const priceVal = pricePerHour !== undefined ? pricePerHour : court.pricePerHour;
    const imgVal = image !== undefined ? image : court.image;
    const featStr = features !== undefined ? JSON.stringify(features) : court.features;
    const availVal = available !== undefined ? (available ? 1 : 0) : court.available;

    await query.run(`
      UPDATE courts 
      SET name = ?, type = ?, location = ?, pricePerHour = ?, image = ?, features = ?, available = ?
      WHERE id = ?
    `, [nameVal, typeVal, locVal, priceVal, imgVal, featStr, availVal, id]);

    res.json({
      id: parseInt(id),
      name: nameVal,
      type: typeVal,
      location: locVal,
      pricePerHour: priceVal,
      rating: court.rating,
      image: imgVal,
      features: features !== undefined ? features : JSON.parse(court.features),
      ownerId: court.ownerId,
      available: availVal === 1
    });
  } catch (err) {
    console.error('Error al editar cancha:', err);
    res.status(500).json({ error: 'Error interno al actualizar la cancha.' });
  }
});

// Eliminar una cancha
app.delete('/api/courts/:id', authenticateToken, authorizeRoles('owner', 'admin'), async (req, res) => {
  const { id } = req.params;

  try {
    const court = await query.get('SELECT * FROM courts WHERE id = ?', [id]);
    if (!court) {
      return res.status(404).json({ error: 'Cancha no encontrada.' });
    }

    if (req.user.role === 'owner' && court.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'No tienes permiso para eliminar esta cancha.' });
    }

    await query.run('DELETE FROM courts WHERE id = ?', [id]);
    res.json({ success: true, message: 'Cancha eliminada correctamente.' });
  } catch (err) {
    console.error('Error al eliminar cancha:', err);
    res.status(500).json({ error: 'Error al eliminar la cancha.' });
  }
});

// --- 📅 RUTAS DE RESERVAS ---

// Obtener reservas según rol
app.get('/api/reservations', authenticateToken, async (req, res) => {
  try {
    let reservations;

    if (req.user.role === 'client') {
      // Un cliente ve sus propias reservas (SQL JOIN para obtener datos de la cancha)
      reservations = await query.all(`
        SELECT r.*, c.name AS courtName, c.image AS courtImage, c.type AS courtType 
        FROM reservations r 
        JOIN courts c ON r.courtId = c.id 
        WHERE r.clientId = ? 
        ORDER BY r.date DESC, r.time DESC
      `, [req.user.id]);
    } else if (req.user.role === 'owner') {
      // Un dueño de cancha ve las reservas realizadas en todas sus canchas (SQL JOIN triple)
      reservations = await query.all(`
        SELECT r.*, c.name AS courtName, c.image AS courtImage, c.type AS courtType, u.name AS clientName, u.email AS clientEmail
        FROM reservations r 
        JOIN courts c ON r.courtId = c.id 
        JOIN users u ON r.clientId = u.id
        WHERE c.ownerId = ? 
        ORDER BY r.date DESC, r.time DESC
      `, [req.user.id]);
    } else if (req.user.role === 'admin') {
      // Un administrador ve todas las reservas
      reservations = await query.all(`
        SELECT r.*, c.name AS courtName, c.image AS courtImage, c.type AS courtType, u.name AS clientName, u.email AS clientEmail
        FROM reservations r 
        JOIN courts c ON r.courtId = c.id 
        JOIN users u ON r.clientId = u.id
        ORDER BY r.date DESC, r.time DESC
      `);
    }

    res.json(reservations);
  } catch (err) {
    console.error('Error al consultar reservas:', err);
    res.status(500).json({ error: 'Error interno al consultar las reservas.' });
  }
});

// Crear una reserva
app.post('/api/reservations', authenticateToken, authorizeRoles('client'), async (req, res) => {
  const { courtId, date, time, paymentMethod } = req.body;
  const clientId = req.user.id;

  if (!courtId || !date || !time || !paymentMethod) {
    return res.status(400).json({ error: 'Faltan datos obligatorios para la reserva.' });
  }

  try {
    // 1. Verificar si la cancha existe
    const court = await query.get('SELECT * FROM courts WHERE id = ?', [courtId]);
    if (!court) {
      return res.status(404).json({ error: 'La cancha seleccionada no existe.' });
    }

    // 2. Verificar si la cancha está marcada como disponible en general
    if (court.available !== 1) {
      return res.status(400).json({ error: 'Esta cancha no está disponible para reservas hoy.' });
    }

    // 3. Verificar conflicto de horario (SQL SELECT para validar coincidencia exacta que no esté cancelada)
    const conflict = await query.get(`
      SELECT * FROM reservations 
      WHERE courtId = ? AND date = ? AND time = ? AND status != 'cancelled'
    `, [courtId, date, time]);

    if (conflict) {
      return res.status(400).json({ error: 'Este horario ya está reservado por otra persona en la fecha seleccionada.' });
    }

    // Calcular total y asignar estado inicial según método de pago
    const total = court.pricePerHour;
    const status = paymentMethod === 'transfer' ? 'pending' : 'confirmed';

    // 4. Insertar reserva en la base de datos (SQL INSERT)
    const result = await query.run(`
      INSERT INTO reservations (courtId, clientId, date, time, status, paymentMethod, total)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [courtId, clientId, date, time, status, paymentMethod, total]);

    res.status(201).json({
      id: result.id,
      courtId,
      clientId,
      date,
      time,
      status,
      paymentMethod,
      total,
      courtName: court.name
    });
  } catch (err) {
    console.error('Error al crear la reserva:', err);
    res.status(500).json({ error: 'Error interno al registrar la reserva.' });
  }
});

// Modificar estado de una reserva (Ej. Cancelar, Confirmar Pago)
app.put('/api/reservations/:id/status', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'El estado es requerido.' });
  }

  try {
    const reservation = await query.get(`
      SELECT r.*, c.ownerId 
      FROM reservations r 
      JOIN courts c ON r.courtId = c.id 
      WHERE r.id = ?
    `, [id]);

    if (!reservation) {
      return res.status(404).json({ error: 'Reserva no encontrada.' });
    }

    // Validar permisos
    let hasPermission = false;
    if (req.user.role === 'admin') {
      hasPermission = true;
    } else if (req.user.role === 'owner' && reservation.ownerId === req.user.id) {
      hasPermission = true;
    } else if (req.user.role === 'client' && reservation.clientId === req.user.id) {
      // Los clientes solo pueden cancelar sus propias reservas
      if (status === 'cancelled') {
        hasPermission = true;
      }
    }

    if (!hasPermission) {
      return res.status(403).json({ error: 'No tienes permiso para actualizar esta reserva.' });
    }

    // SQL UPDATE para cambiar el estado de la reserva
    await query.run('UPDATE reservations SET status = ? WHERE id = ?', [status, id]);
    res.json({ id: parseInt(id), status, success: true });
  } catch (err) {
    console.error('Error al actualizar estado de reserva:', err);
    res.status(500).json({ error: 'Error al cambiar el estado de la reserva.' });
  }
});

// --- 📊 RUTAS DE ESTADÍSTICAS (SQL Agregaciones y Consultas Complejas) ---

// Estadísticas para Administrador
app.get('/api/stats/admin', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    // 1. Contador de usuarios registrados (SQL COUNT)
    const usersCount = await query.get('SELECT COUNT(*) AS count FROM users');
    
    // 2. Contador de canchas (SQL COUNT)
    const courtsCount = await query.get('SELECT COUNT(*) AS count FROM courts');

    // 3. Contador de reservas (SQL COUNT)
    const reservationsCount = await query.get('SELECT COUNT(*) AS count FROM reservations');

    // 4. Suma de ingresos totales (SQL SUM con condicionales)
    const earningsSum = await query.get(`
      SELECT SUM(total) AS sum 
      FROM reservations 
      WHERE status = 'completed' OR status = 'confirmed'
    `);

    // 5. Últimas 5 reservas (SQL JOIN)
    const latestReservations = await query.all(`
      SELECT r.id, r.date, r.time, r.status, r.total, c.name AS courtName, u.name AS clientName
      FROM reservations r
      JOIN courts c ON r.courtId = c.id
      JOIN users u ON r.clientId = u.id
      ORDER BY r.id DESC
      LIMIT 5
    `);

    res.json({
      totalUsers: usersCount.count,
      totalCourts: courtsCount.count,
      totalReservations: reservationsCount.count,
      totalEarnings: earningsSum.sum || 0,
      latestReservations
    });
  } catch (err) {
    console.error('Error al obtener estadísticas de admin:', err);
    res.status(500).json({ error: 'Error al calcular estadísticas globales.' });
  }
});

// Estadísticas para Dueño de Cancha
app.get('/api/stats/owner', authenticateToken, authorizeRoles('owner'), async (req, res) => {
  const ownerId = req.user.id;

  try {
    // 1. Total de canchas propias del dueño (SQL COUNT)
    const courtsCount = await query.get('SELECT COUNT(*) AS count FROM courts WHERE ownerId = ?', [ownerId]);

    // 2. Total ingresos generados por reservas confirmadas/completadas en sus canchas (SQL SUM + JOIN)
    const earningsSum = await query.get(`
      SELECT SUM(r.total) AS sum
      FROM reservations r
      JOIN courts c ON r.courtId = c.id
      WHERE c.ownerId = ? AND (r.status = 'completed' OR r.status = 'confirmed')
    `, [ownerId]);

    // 3. Total de reservas en sus canchas (SQL COUNT + JOIN)
    const reservationsCount = await query.get(`
      SELECT COUNT(r.id) AS count
      FROM reservations r
      JOIN courts c ON r.courtId = c.id
      WHERE c.ownerId = ?
    `, [ownerId]);

    // 4. Próximas 5 reservas a disputarse (SQL JOIN)
    const upcomingReservations = await query.all(`
      SELECT r.id, r.date, r.time, r.status, r.total, c.name AS courtName, u.name AS clientName
      FROM reservations r
      JOIN courts c ON r.courtId = c.id
      JOIN users u ON r.clientId = u.id
      WHERE c.ownerId = ? AND r.status IN ('confirmed', 'pending')
      ORDER BY r.date ASC, r.time ASC
      LIMIT 5
    `, [ownerId]);

    res.json({
      totalCourts: courtsCount.count,
      totalEarnings: earningsSum.sum || 0,
      totalReservations: reservationsCount.count,
      upcomingReservations
    });
  } catch (err) {
    console.error('Error al obtener estadísticas de dueño:', err);
    res.status(500).json({ error: 'Error al calcular estadísticas del propietario.' });
  }
});

// Levantar el servidor
app.listen(PORT, () => {
  console.log(`Servidor de API corriendo en http://localhost:${PORT}`);
});
