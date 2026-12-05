const ImageKit = require("@imagekit/nodejs");

const client = new ImageKit({
  privateKey: "private_OgS72NC0xSzZTAuqmTbMimLNvtc=", // This is the default and can be omitted
});


async function uploadFile(buffer, caption){

    const response = await client.files.upload({
        file: buffer.toString("base64"),
        fileName: caption,
      });

      console.log(response);

      return response
}


module.exports = uploadFile;