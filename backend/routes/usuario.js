const express = require('express');
const router = express.Router();
const db = require('../../backend/conexion'); // importamos la conexión

const ejecutarQuery = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.query(query, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
};

// las funciones para transformar datos
const obtenerPrimerElemento = (lista) => lista[0] || null;
const esListaVacia = (lista) => lista.length === 0;

// LEER para buscar usuario por cédula
router.get('/:cedula', async (req, res) => {
  const { cedula } = req.params;
  const query = 'SELECT * FROM usuario WHERE cedula = ?';

  try {
    // Uso de la promesa
    const rows = await ejecutarQuery(query, [cedula]);

    if (esListaVacia(rows)) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    res.json(obtenerPrimerElemento(rows));
  } catch (err) {
    res.status(500).json({ error: 'Error en la base de datos', detalles: err });
  }
});

// CREAR para agregar un usuario
router.post('/', async (req, res) => {
  const { cedula, nombres, direccion, telefono } = req.body;
  const query = 'INSERT INTO usuario (cedula, nombres, direccion, telefono) VALUES (?, ?, ?, ?)';

  try {
    const result = await ejecutarQuery(query, [cedula, nombres, direccion, telefono]);
    res.json({ mensaje: 'Usuario creado con éxito', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err });
  }
});

// ACTUALIZAR para editar un usuario
router.put('/:cedula', async (req, res) => {
  const { cedula } = req.params;
  const { nombres, direccion, telefono } = req.body;
  const query = 'UPDATE usuario SET nombres = ?, direccion = ?, telefono = ? WHERE cedula = ?';

  try {
    await ejecutarQuery(query, [nombres, direccion, telefono, cedula]);
    res.json({ mensaje: 'Usuario actualizado con éxito' });
  } catch (err) {
    res.status(500).json({ error: err });
  }
});

// BORRAR para eliminar un usuario 
router.delete('/:cedula', async (req, res) => {
  const { cedula } = req.params;
  const query = 'DELETE FROM usuario WHERE cedula = ?';

  try {
    await ejecutarQuery(query, [cedula]);
    res.json({ mensaje: 'Usuario eliminado con éxito' });
  } catch (err) {
    res.status(500).json({ error: err });
  }
});

module.exports = router;