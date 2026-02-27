const db = require('../config/database');

// Get available blood requests
exports.getAvailableRequests = async (req, res) => {
  try {
    // Check if user has blood_type
    if (!req.user.blood_type) {
      return res.status(400).json({ message: 'Blood type not found for user' });
    }

    const [requests] = await db.execute(`
      SELECT br.*, u.name as hospital_name, u.address as hospital_address,
             u.phone as hospital_phone
      FROM blood_requests br
      JOIN users u ON br.hospital_id = u.id
      WHERE br.status = 'pending' 
        AND br.blood_type = ?
      ORDER BY 
        CASE br.urgency
          WHEN 'emergency' THEN 1
          WHEN 'urgent' THEN 2
          WHEN 'normal' THEN 3
        END,
        br.request_date DESC
    `, [req.user.blood_type]);

    res.json(requests);
  } catch (error) {
    console.error('Error in getAvailableRequests:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get donor's donations history
exports.getDonations = async (req, res) => {
  try {
    const [donations] = await db.execute(`
      SELECT d.*, u.name as hospital_name, u.address as hospital_address,
             u.phone as hospital_phone, br.blood_type, br.units,
             br.patient_name
      FROM donations d
      JOIN users u ON d.hospital_id = u.id
      LEFT JOIN blood_requests br ON d.request_id = br.id
      WHERE d.donor_id = ?
      ORDER BY d.donation_date DESC
    `, [req.user.id]);

    res.json(donations);
  } catch (error) {
    console.error('Error in getDonations:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Accept a blood request
exports.acceptRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    // Check if request exists and is pending
    const [requests] = await db.execute(
      'SELECT * FROM blood_requests WHERE id = ? AND status = "pending"',
      [requestId]
    );

    if (requests.length === 0) {
      return res.status(404).json({ message: 'Request not found or already accepted' });
    }

    const request = requests[0];

    // Start transaction
    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      // Create donation record
      await connection.execute(
        'INSERT INTO donations (donor_id, request_id, hospital_id, status) VALUES (?, ?, ?, ?)',
        [req.user.id, requestId, request.hospital_id, 'scheduled']
      );

      // Update request status
      await connection.execute(
        'UPDATE blood_requests SET status = "accepted" WHERE id = ?',
        [requestId]
      );

      await connection.commit();
      connection.release();

      res.json({ message: 'Request accepted successfully' });
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  } catch (error) {
    console.error('Error in acceptRequest:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Accept a blood request
exports.acceptRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    // Check if request exists and is pending
    const [requests] = await db.execute(
      'SELECT * FROM blood_requests WHERE id = ? AND status = "pending"',
      [requestId]
    );

    if (requests.length === 0) {
      return res.status(404).json({ message: 'Request not found or already accepted' });
    }

    const request = requests[0];

    // Check if donor's blood type matches
    if (request.blood_type !== req.user.blood_type) {
      return res.status(400).json({ 
        message: `Blood type mismatch. This request requires ${request.blood_type} blood.` 
      });
    }

    // Check if donor has already accepted this request
    const [existingDonation] = await db.execute(
      'SELECT * FROM donations WHERE donor_id = ? AND request_id = ?',
      [req.user.id, requestId]
    );

    if (existingDonation.length > 0) {
      return res.status(400).json({ message: 'You have already accepted this request' });
    }

    // Start transaction
    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      // Create donation record
      await connection.execute(
        'INSERT INTO donations (donor_id, request_id, hospital_id, status) VALUES (?, ?, ?, ?)',
        [req.user.id, requestId, request.hospital_id, 'accepted']
      );

      // Update request status
      await connection.execute(
        'UPDATE blood_requests SET status = "accepted" WHERE id = ?',
        [requestId]
      );

      await connection.commit();
      connection.release();

      res.json({ 
        message: 'Request accepted successfully',
        requestId: requestId 
      });
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  } catch (error) {
    console.error('Error in acceptRequest:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};