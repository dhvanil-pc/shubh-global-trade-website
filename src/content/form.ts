/** Labels and messages for the inquiry forms. {phone} is filled in from the central settings. */
export const formContent = {
  labels: {
    name: "Name",
    phone: "Phone number",
    email: "Email address (optional)",
    company: "Company (optional)",
    location: "Where do you need it?",
    item: "What do you need?",
    capacity: "Size or capacity (optional)",
    details: "Anything else we should know? (optional)",
    message: "How can we help?",
  },
  placeholders: {
    item: "Choose one",
  },
  hints: {
    capacity: "In litres per hour (LPH), or your daily water use. Leave it blank if you are not sure.",
    location: "City or area, for example Sargasan, Gandhinagar.",
  },
  submit: {
    contact: "Send message",
    quote: "Send enquiry",
  },
  validation: {
    nameRequired: "Enter your name.",
    phoneRequired: "Enter your phone number.",
    phoneInvalid: "Enter a valid phone number, for example 98765 43210.",
    emailInvalid: "Enter a valid email address, for example name@example.com.",
    itemRequired: "Choose what you need.",
    locationRequired: "Enter the city or area.",
    messageRequired: "Tell us what you need.",
    messageTooShort: "Add a little more detail to your message.",
    messageTooLong: "Shorten your message and try again.",
    fieldTooLong: "Shorten this entry.",
    summary: "Check the marked fields and send the form again.",
  },
  submitting: "Sending...",
  success: {
    heading: "Your message was sent",
    text: "Thank you. We have your details. If it is urgent, call {phone}.",
  },
  errorNotConfigured: {
    heading: "Your message was not sent",
    text: "The online form is not working at the moment. Please call or WhatsApp us on {phone}.",
  },
  errorFailed: {
    heading: "We could not confirm your message",
    text: "Something went wrong and your message may not have reached us. Try again, or call or WhatsApp us on {phone}.",
  },
  rateLimited:
    "Too many messages were sent from this connection. Please wait and try again, or call {phone}.",
};
