import Notification from '../models/Notification.js';

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ destinataire: req.user._id })
      .sort('-createdAt')
      .limit(50);
    const nonLues = await Notification.countDocuments({
      destinataire: req.user._id,
      lue: false,
    });
    res.json({ notifications, nonLues });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const markAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { destinataire: req.user._id, lue: false },
      { lue: true }
    );
    res.json({ message: 'Notifications marquées comme lues' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const markOneAsRead = async (req, res) => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, destinataire: req.user._id },
      { lue: true },
      { new: true }
    );
    res.json(notif);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
