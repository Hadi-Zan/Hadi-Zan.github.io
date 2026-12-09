const contactForm = document.querySelector('.contact-form');
const contactMessage = contactForm.querySelector('textarea');
const recipient = document.querySelector('.contact-email').getAttribute('href');

contactForm.hidden = false;
contactMessage.addEventListener('input', () => contactMessage.setCustomValidity(''));
contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const message = contactMessage.value.trim();
  if (!message) {
    contactMessage.setCustomValidity('Enter a message to open an email draft.');
    contactMessage.reportValidity();
    return;
  }

  const body = encodeURIComponent(message.replace(/\r?\n/g, '\r\n'));
  const draft = document.createElement('a');
  draft.href = `${recipient}?subject=Portfolio%20enquiry&body=${body}`;
  draft.click();
});
