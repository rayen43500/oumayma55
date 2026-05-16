import Notification from '../models/Notification.js';
import { sendEmail } from './email.js';

let ioInstance = null;

export const setIO = (io) => {
  ioInstance = io;
};

export const createNotification = async ({
  destinataire,
  type,
  titre,
  message,
  lien,
  metadata,
  email,
}) => {
  const notification = await Notification.create({
    destinataire,
    type,
    titre,
    message,
    lien,
    metadata,
  });

  if (ioInstance) {
    ioInstance.to(destinataire.toString()).emit('notification', notification);
  }

  if (email) {
    await sendEmail({
      to: email,
      subject: titre,
      text: message,
      html: `<p>${message}</p>${lien ? `<p><a href="${lien}">Voir les détails</a></p>` : ''}`,
    }).catch(() => {});
  }

  return notification;
};
