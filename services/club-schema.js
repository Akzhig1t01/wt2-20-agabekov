
const categories = ['Technology', 'Science', 'Arts', 'Sports', 'Volunteering', 'Other'];
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

module.exports = {
  name: {
    type: 'string',
    required: true,
    min: 3,
    max: 60
  },
  category: {
    type: 'enum',
    required: true,
    values: categories
  },
  description: {
    type: 'string',
    required: true,
    min: 10,
    max: 500
  },
  meetingDay: {
    type: 'enum',
    required: true,
    values: days
  },
  room: {
    type: 'string',
    required: true,
    min: 2,
    max: 30
  },
  maxMembers: {
    type: 'integer',
    required: true,
    min: 1,
    max: 500
  }
};
