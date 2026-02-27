const db = require('../config/database');

// Create blood request
exports.createRequest = async (req, res) => {
  try {
    const { patient_name, blood_type, units, urgency } = req.body;

    const [result] = await db.execute(
      'INSERT INTO blood_requests (hospital_id, patient_name, blood_type, units, urgency) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, patient_name, blood_type, units, urgency]
    );

    res.status(201).json({
      id: result.insertId,
      patient_name,
      blood_type,
      units,
      urgency,
      status: 'pending'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get hospital's requests
exports.getRequests = async (req, res) => {
  try {
    const [requests] = await db.execute(`
      SELECT br.*, 
        (SELECT COUNT(*) FROM donations WHERE request_id = br.id) as donor_count
      FROM blood_requests br
      WHERE br.hospital_id = ?
      ORDER BY 
        CASE br.urgency
          WHEN 'emergency' THEN 1
          WHEN 'urgent' THEN 2
          WHEN 'normal' THEN 3
        END,
        br.request_date DESC
    `, [req.user.id]);

    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get donors who accepted requests
exports.getDonors = async (req, res) => {
  try {
    const [donors] = await db.execute(`
      SELECT u.id, u.name, u.blood_type, u.phone, u.address, d.donation_date
      FROM donations d
      JOIN users u ON d.donor_id = u.id
      WHERE d.hospital_id = ?
      ORDER BY d.donation_date DESC
    `, [req.user.id]);

    res.json(donors);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};