// RULES
const SPECIAL_CHARACTERS_RULE = /^[^<>;`"]*$/;
const PHONE_NUMBER_RULE = /^[\d+ ]+$/;

// RULES
export const REGEX = {
  SPECIAL_CHARACTERS_RULE,
  PHONE_NUMBER_RULE,
};

// MESSAGES
const SPECIAL_CHARACTERS_MESSAGE = 'special characters are not allowed';
const PHONE_NUMBER_MESSAGE = 'phone number is not valid';

export const MESSAGE = {
  SPECIAL_CHARACTERS_MESSAGE,
  PHONE_NUMBER_MESSAGE,
};
