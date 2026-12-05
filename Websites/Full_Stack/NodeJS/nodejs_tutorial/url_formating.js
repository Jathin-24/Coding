const url = require('url');

const url_parse_data = {
  protocol: 'https:',
  slashes: true,
  auth: null,
  host: 'www.jathin.com:8000',
  port: '8000',
  hostname: 'www.jathin.com',
  hash: '#section2',
  search: '?user=%22jathin&id=1234',
  pathname: '/pathname',
  path: '/pathname?user=%22jathin&id=1234',
  href: 'https://www.jathin.com:8000/pathname?user=%22jathin&id=1234#section2'
}

const b = url.format(url_parse_data);

console.log(b);