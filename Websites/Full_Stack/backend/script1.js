var figlet = require('figlet');

figlet("Jathin", (err, data) =>{
    if (err) {
        console.log('some thing is wrong');
        console.dir(err);
        return;
    }
    console.log(data);
})