const multer = require('multer');
console.log('typeof:', typeof multer);
console.log('keys:', Object.keys(multer).join(', '));
const upload = multer({ dest: 'uploads/' });
console.log('single type:', typeof upload.single);
console.log('array type:', typeof upload.array);
console.log('fields type:', typeof upload.fields);
