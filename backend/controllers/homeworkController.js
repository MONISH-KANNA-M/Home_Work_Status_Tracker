const Homework = require('../models/Homework');

// Get all homework (students see their own, teachers see all)
const getAllHomework = async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'student') {
      query.student = req.user._id;
    }

    const homework = await Homework.find(query)
      .populate('student', 'name email')
      .populate('updatedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(homework);
  } catch (error) {
    console.error('Get homework error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create new homework
const createHomework = async (req, res) => {
  try {
    const { title, description, subject, dueDate } = req.body;

    const homework = new Homework({
      title,
      description,
      subject,
      dueDate,
      student: req.user._id
    });

    await homework.save();
    await homework.populate('student', 'name email');

    // Emit real-time notification to teachers
    req.io.emit('homeworkSubmitted', {
      homework,
      message: `📥 Real-Time Update: Student Submission Detected`,
      details: {
        student: homework.student.name,
        subject: homework.subject,
        submittedAt: homework.submittedAt,
        status: homework.status
      }
    });

    res.status(201).json(homework);
  } catch (error) {
    console.error('Create homework error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update homework status
const updateHomework = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const homework = await Homework.findById(id);
    if (!homework) {
      return res.status(404).json({ message: 'Homework not found' });
    }

    // Only teachers can update status, students can only update their own homework
    if (req.user.role === 'student' && homework.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    homework.status = status;
    homework.updatedBy = req.user._id;
    await homework.save();
    
    await homework.populate('student', 'name email');
    await homework.populate('updatedBy', 'name');

    // Emit real-time status update
    req.io.emit('statusUpdated', {
      homework,
      message: `Status updated to ${status}`,
      updatedBy: req.user.name
    });

    res.json(homework);
  } catch (error) {
    console.error('Update homework error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete homework
const deleteHomework = async (req, res) => {
  try {
    const { id } = req.params;

    const homework = await Homework.findById(id);
    if (!homework) {
      return res.status(404).json({ message: 'Homework not found' });
    }

    // Students can only delete their own homework
    if (req.user.role === 'student' && homework.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Homework.findByIdAndDelete(id);

    // Emit real-time deletion notification
    req.io.emit('homeworkDeleted', {
      homeworkId: id,
      message: 'Homework deleted',
      deletedBy: req.user.name
    });

    res.json({ message: 'Homework deleted successfully' });
  } catch (error) {
    console.error('Delete homework error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get homework statistics
const getHomeworkStats = async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'student') {
      query.student = req.user._id;
    }

    const stats = await Homework.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const formattedStats = {
      total: 0,
      Pending: 0,
      Shortlisted: 0,
      Rejected: 0
    };

    stats.forEach(stat => {
      formattedStats[stat._id] = stat.count;
      formattedStats.total += stat.count;
    });

    res.json(formattedStats);
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllHomework,
  createHomework,
  updateHomework,
  deleteHomework,
  getHomeworkStats
};