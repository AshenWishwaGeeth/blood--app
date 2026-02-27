const db = require('../config/database');

// Create blood request
exports.createRequest = async (req, res) => {
  try {
    const { patient_name, blood_type, units, urgency } = req.body;

    // Validate input
    if (!blood_type || !units) {
      return res.status(400).json({ message: 'Blood type and units are required' });
    }

    const [result] = await db.execute(
      'INSERT INTO blood_requests (hospital_id, patient_name, blood_type, units, urgency) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, patient_name || null, blood_type, units, urgency || 'normal']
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
    console.error('Error in createRequest:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get hospital's requests
exports.getRequests = async (req, res) => {
  try {
    const [requests] = await db.execute(`
      SELECT br.*, 
        (SELECT COUNT(*) FROM donations WHERE request_id = br.id) as donor_count,
        (SELECT GROUP_CONCAT(donor_id) FROM donations WHERE request_id = br.id) as donor_ids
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
    console.error('Error in getRequests:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get donors who accepted requests
exports.getDonors = async (req, res) => {
  try {
    const [donors] = await db.execute(`
      SELECT u.id, u.name, u.blood_type, u.phone, u.address, 
             d.donation_date, d.status as donation_status,
             br.blood_type as requested_blood, br.units
      FROM donations d
      JOIN users u ON d.donor_id = u.id
      LEFT JOIN blood_requests br ON d.request_id = br.id
      WHERE d.hospital_id = ?
      ORDER BY d.donation_date DESC
    `, [req.user.id]);

    res.json(donors);
  } catch (error) {
    console.error('Error in getDonors:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};