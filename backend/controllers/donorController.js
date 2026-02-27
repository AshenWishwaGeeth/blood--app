const db = require('../config/database');

// Get available blood requests
exports.getAvailableRequests = async (req, res) => {
  try {
    const [requests] = await db.execute(`
      SELECT br.*, u.name as hospital_name, u.address as hospital_address 
      FROM blood_requests br
      JOIN users u ON br.hospital_id = u.id
      WHERE br.status = 'pending' AND br.blood_type = ?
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
    console.error(error);
    res.status(500).json({ message: 'Server error' });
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

    // Create donation record
    await db.execute(
      'INSERT INTO donations (donor_id, request_id, hospital_id) VALUES (?, ?, ?)',
      [req.user.id, requestId, request.hospital_id]
    );

    // Update request status
    await db.execute(
      'UPDATE blood_requests SET status = "accepted" WHERE id = ?',
      [requestId]
    );

    res.json({ message: 'Request accepted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get donor's donations history
exports.getDonations = async (req, res) => {
  try {
    const [donations] = await db.execute(`
      SELECT d.*, u.name as hospital_name, br.blood_type, br.units 
      FROM donations d
      JOIN users u ON d.hospital_id = u.id
      JOIN blood_requests br ON d.request_id = br.id
      WHERE d.donor_id = ?
      ORDER BY d.donation_date DESC
    `, [req.user.id]);

    res.json(donations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};