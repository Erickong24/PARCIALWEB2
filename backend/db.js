import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

console.log('Cargando configuración de conexión a MySQL...');

let pool;

// Inicializamos el Pool principal
function createPool() {
  pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'sportreserve',
    port: parseInt(process.env.DB_PORT || '3306'),
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
}

// Wrapper query para mantener compatibilidad 1:1 con server.js
export const query = {
  async run(sql, params = []) {
    const [result] = await pool.execute(sql, params);
    return { id: result.insertId, changes: result.affectedRows };
  },
  async get(sql, params = []) {
    const [rows] = await pool.execute(sql, params);
    return rows[0] || null;
  },
  async all(sql, params = []) {
    const [rows] = await pool.execute(sql, params);
    return rows;
  }
};

export async function initDatabase() {
  try {
    // 1. Conexión inicial sin base de datos para verificar/crear la base de datos sportreserve
    console.log('Verificando si la base de datos existe en el servidor MySQL...');
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: parseInt(process.env.DB_PORT || '3306'),
      charset: 'utf8mb4'
    });

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'sportreserve'}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await connection.end();
    console.log(`Base de datos "${process.env.DB_NAME || 'sportreserve'}" lista.`);

    // 2. Crear pool de conexiones principal
    createPool();

    // 3. Crear tablas en dialecto MySQL
    console.log('Verificando/Creando tablas SQL en MySQL...');
    
    // Tabla Users
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL CHECK(role IN ('client', 'admin', 'owner')),
        phone VARCHAR(50),
        avatar VARCHAR(500)
      );
    `);

    // Tabla Courts
    await pool.query(`
      CREATE TABLE IF NOT EXISTS courts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(255) NOT NULL,
        location VARCHAR(255) NOT NULL,
        pricePerHour DOUBLE NOT NULL,
        rating DOUBLE DEFAULT 5.0,
        image VARCHAR(500),
        features TEXT, -- JSON Array String
        ownerId INT NOT NULL,
        available TINYINT DEFAULT 1,
        FOREIGN KEY (ownerId) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    // Tabla Reservations
    await pool.query(`
      CREATE TABLE IF NOT EXISTS reservations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        courtId INT NOT NULL,
        clientId INT NOT NULL,
        date VARCHAR(50) NOT NULL,
        time VARCHAR(50) NOT NULL,
        status VARCHAR(50) NOT NULL CHECK(status IN ('confirmed', 'pending', 'completed', 'cancelled')),
        paymentMethod VARCHAR(50) NOT NULL CHECK(paymentMethod IN ('credit_card', 'transfer', 'cash')),
        total DOUBLE NOT NULL,
        FOREIGN KEY (courtId) REFERENCES courts(id) ON DELETE CASCADE,
        FOREIGN KEY (clientId) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    console.log('Tablas SQL creadas/verificadas en MySQL con éxito.');

    // 4. Sembrar datos iniciales si no existen usuarios
    const [rows] = await pool.query('SELECT COUNT(*) AS count FROM users');
    if (rows[0].count === 0) {
      console.log('Sembrando base de datos con datos de prueba iniciales...');

      const hashedPassword = await bcrypt.hash('password123', 10);

      // Insertar usuarios semilla
      const [resClient] = await pool.execute(`
        INSERT INTO users (name, email, password, role, phone, avatar)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [
        'Juan Pérez', 
        'cliente@sportreserve.com', 
        hashedPassword, 
        'client', 
        '+57 300 123 4567', 
        'https://ui-avatars.com/api/?name=Juan+Perez&background=0D8ABC&color=fff'
      ]);

      const [resAdmin] = await pool.execute(`
        INSERT INTO users (name, email, password, role, phone, avatar)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [
        'Admin Principal', 
        'admin@sportreserve.com', 
        hashedPassword, 
        'admin', 
        '+57 310 987 6543', 
        'https://ui-avatars.com/api/?name=Admin+Principal&background=10b981&color=fff'
      ]);

      const [resOwner] = await pool.execute(`
        INSERT INTO users (name, email, password, role, phone, avatar)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [
        'Carlos Dueño', 
        'owner@sportreserve.com', 
        hashedPassword, 
        'owner', 
        '+57 320 555 4433', 
        'https://ui-avatars.com/api/?name=Carlos+Dueno&background=f59e0b&color=fff'
      ]);

      const clientUserId = resClient.insertId;
      const ownerUserId = resOwner.insertId;

      console.log('Usuarios semilla insertados en MySQL.');

      // Insertar canchas semilla
      const courtsSeed = [
        {
          name: "Cancha de Fútbol 5 Las Palmas",
          type: "Fútbol",
          location: "Sede Norte",
          pricePerHour: 45000,
          rating: 4.8,
          image: "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
          features: ["Césped sintético", "Iluminación LED", "Gradería", "Camerinos"],
          ownerId: ownerUserId,
          available: 1
        },
        {
          name: "Cancha de Tenis Pro",
          type: "Tenis",
          location: "Complejo Deportivo Sur",
          pricePerHour: 60000,
          rating: 4.9,
          image: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
          features: ["Polvo de ladrillo", "Árbitro opcional", "Bebederos"],
          ownerId: ownerUserId,
          available: 1
        },
        {
          name: "Coliseo de Baloncesto",
          type: "Baloncesto",
          location: "Centro",
          pricePerHour: 55000,
          rating: 4.7,
          image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
          features: ["Maderamen", "Tableros de acrílico", "Techo cubierto"],
          ownerId: ownerUserId,
          available: 1
        },
        {
          name: "Cancha Sintética El Pibe",
          type: "Fútbol",
          location: "Sede Occidente",
          pricePerHour: 50000,
          rating: 4.6,
          image: "https://images.unsplash.com/photo-1459865264687-595d652de67e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
          features: ["Césped sintético", "Parqueadero", "Cafetería"],
          ownerId: ownerUserId,
          available: 0
        },
        {
          name: "Pista de Padel Elite",
          type: "Padel",
          location: "Club Norte",
          pricePerHour: 70000,
          rating: 5.0,
          image: "https://images.unsplash.com/photo-1614041793165-2766860361f3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
          features: ["Cristal panorámico", "Césped artificial", "Iluminación profesional"],
          ownerId: ownerUserId,
          available: 1
        },
        {
          name: "Cancha de Voleibol Playa",
          type: "Voleibol",
          location: "Sede Sur",
          pricePerHour: 40000,
          rating: 4.5,
          image: "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
          features: ["Arena sílica", "Red profesional", "Duchas al aire libre"],
          ownerId: ownerUserId,
          available: 1
        }
      ];

      for (const court of courtsSeed) {
        await pool.execute(`
          INSERT INTO courts (name, type, location, pricePerHour, rating, image, features, ownerId, available)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          court.name,
          court.type,
          court.location,
          court.pricePerHour,
          court.rating,
          court.image,
          JSON.stringify(court.features),
          court.ownerId,
          court.available
        ]);
      }
      console.log('Canchas semilla insertadas en MySQL.');

      // Obtener canchas para asociar reservas
      const [dbCourts] = await pool.query('SELECT id, pricePerHour FROM courts');
      const court1 = dbCourts[0];
      const court2 = dbCourts[1];
      const court5 = dbCourts[4] || dbCourts[2];

      // Insertar reservas semilla
      const reservationsSeed = [
        {
          courtId: court1.id,
          clientId: clientUserId,
          date: "2026-05-15",
          time: "18:00",
          status: "confirmed",
          paymentMethod: "credit_card",
          total: court1.pricePerHour
        },
        {
          courtId: court2.id,
          clientId: clientUserId,
          date: "2026-05-18",
          time: "10:00",
          status: "pending",
          paymentMethod: "transfer",
          total: court2.pricePerHour
        },
        {
          courtId: court1.id,
          clientId: clientUserId,
          date: "2026-05-10",
          time: "19:00",
          status: "completed",
          paymentMethod: "cash",
          total: court1.pricePerHour
        },
        {
          courtId: court5.id,
          clientId: clientUserId,
          date: "2026-05-20",
          time: "16:00",
          status: "cancelled",
          paymentMethod: "credit_card",
          total: court5.pricePerHour
        }
      ];

      for (const res of reservationsSeed) {
        await pool.execute(`
          INSERT INTO reservations (courtId, clientId, date, time, status, paymentMethod, total)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [res.courtId, res.clientId, res.date, res.time, res.status, res.paymentMethod, res.total]);
      }
      console.log('Reservas semilla insertadas con éxito.');
    }
  } catch (err) {
    console.error('Error inicializando base de datos MySQL:', err);
    console.error('Asegúrate de que tu servidor MySQL local esté corriendo en el puerto configurado (3306 por defecto).');
  }
}

export default pool;
