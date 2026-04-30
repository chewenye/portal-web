// English - Validation Messages

export default {
  required: 'This field is required',
  requiredField: '{field} is required',
  type: {
    string: '{field} must be a string',
    number: '{field} must be a number',
    boolean: '{field} must be a boolean',
    integer: '{field} must be an integer',
    float: '{field} must be a float',
    array: '{field} must be an array',
    object: '{field} must be an object',
    date: '{field} must be a valid date',
    email: 'Please enter a valid email address',
    url: 'Please enter a valid URL',
    hex: '{field} must be hexadecimal',
    phone: 'Please enter a valid phone number',
    idCard: 'Please enter a valid ID card number',
  },
  length: {
    min: '{field} must be at least {min} characters',
    max: '{field} cannot exceed {max} characters',
    range: '{field} must be between {min} and {max} characters',
    exact: '{field} must be exactly {len} characters',
  },
  number: {
    min: '{field} cannot be less than {min}',
    max: '{field} cannot be greater than {max}',
    range: '{field} must be between {min} and {max}',
    positive: '{field} must be a positive number',
    negative: '{field} must be a negative number',
    integer: '{field} must be an integer',
  },
  pattern: {
    mismatch: '{field} format is invalid',
  },
  compare: {
    equal: '{field} must equal {target}',
    notEqual: '{field} cannot equal {target}',
    greaterThan: '{field} must be greater than {target}',
    lessThan: '{field} must be less than {target}',
  },
  custom: {
    password: 'Password must contain letters and numbers, 6-20 characters',
    passwordConfirm: 'Passwords do not match',
    username: 'Username can only contain letters, numbers and underscores',
    notAllowed: 'Value not allowed',
    unique: '{field} already exists',
  },
}
