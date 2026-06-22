const ticketAudio = new Audio('/sounds/ticket.mp3');
const messageAudio = new Audio('/sounds/message.mp3');

ticketAudio.preload = 'auto';
messageAudio.preload = 'auto';

export const playTicketSound = () => {
  try {
    ticketAudio.currentTime = 0;
    ticketAudio.play().catch(e => console.warn('Ticket sound blocked', e));
  } catch (e) {}
};

export const playMessageSound = () => {
  try {
    messageAudio.currentTime = 0;
    messageAudio.play().catch(e => console.warn('Message sound blocked', e));
  } catch (e) {}
};
