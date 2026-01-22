import express from 'express';
import db from '../config/database.js';

const router = express.Router();

router.post('/assignmentsInsert', async (req, res) => {
  const { courseId, title, content, gradingMethods, gradingPercentage, startDate, dueDate, attachments,criteriagroupId} = req.body;

  console.log("received data", req.body);
  
  // Ensure attachments is an array and is not empty
  if (!attachments || attachments.length === 0) {
    return res.status(400).json({ success: false, message: 'No files provided' });
  }

  console.log('Received data:', req.body);
  const criteriagroup = criteriagroupId ? criteriagroupId : null;

  
  try {
    // Construct SQL query to insert the assignment data
    const query = `
      INSERT INTO assignments (course_id, title, content, grading_methods, grading_percentage, start_date, due_date, attachments,criteriagroup_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?,?)
    `;

    const parameters = [
      courseId, 
      title, 
      content, 
      JSON.stringify(gradingMethods),  // Convert array to string
      JSON.stringify(gradingPercentage),  // Convert object to string
      startDate, 
      dueDate,
      JSON.stringify(attachments),
      criteriagroup  
    ];

    console.log('Parameters:', parameters);

    // Execute query to insert data
    const result = await db.query(query, { replacements: parameters });

    // Return success message
    res.json({ success: true, message: 'Assignment created successfully', data: result });
  } catch (error) {
    console.error('Database insertion error:', error);
    res.status(500).json({ success: false, message: 'Submission failed, please try again!', error: error.message || error });
  }
});


export default router;
