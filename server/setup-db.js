import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

async function setupDatabase() {
  const {
    DB_HOST = 'localhost',
    DB_USER = 'root',
    DB_PASSWORD = '212005',
    DB_NAME = 'restaurant_db',
  } = process.env;

  // Connect without database to create it
  const connection = await mysql.createConnection({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
  });

  try {
    console.log('📦 Creating database...');
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${DB_NAME}`);
    console.log(`✅ Database "${DB_NAME}" created successfully`);

    // Read schema file
    const schemaPath = path.join(process.cwd(), 'src', 'config', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Use the database
    await connection.query(`USE ${DB_NAME}`);

    console.log('📋 Importing schema...');
    const statements = schema.split(';').filter(s => s.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.query(statement);
      }
    }

    // Hash the default admin password
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await connection.query(
      "UPDATE users SET password = ? WHERE email = 'admin@huongvi.vn'",
      [hashedPassword]
    );
    console.log('✅ Admin password has been set to: admin123');

    console.log('✅ Schema imported successfully');
    console.log('🎉 Database setup complete!');
    console.log('\n📝 Default admin account:');
    console.log('   Email: admin@huongvi.vn');
    console.log('   Password: admin123');

  } catch (error) {
    console.error('❌ Error setting up database:', error);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

setupDatabase();