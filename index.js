const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function downloadImage(url, filename) {
    const imagePath = path.resolve(__dirname, filename);
    const writer = fs.createWriteStream(imagePath);

    const response = await axios({
        url: url,
        method: 'GET',
        responseType: 'stream'
    });

    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
        writer.on('finish', resolve);
        writer.on('error', reject);
    });
}

(async () => {
    try {
        console.log('Sending request to https://wumo.com/wumo/archive...');
        const response = await axios.get('https://wumo.com/wumo/archive');
        
        console.log('Getting comics list...');
        const $ = cheerio.load(response.data);
        
        const imageElements = $('.archive-item a img');
        console.log(`Found comics on the page: ${imageElements.length}`);

        for (let i = 0; i < imageElements.length; i++) {
            const relativeSrc = $(imageElements[i]).attr('src');
            if (!relativeSrc) continue;

            const fullUrl = `https://wumo.com${relativeSrc}`;
            
            const fileName = `comic_${i + 1}.jpg`;
            
            console.log(`[${i + 1}/${imageElements.length}] Downloading: ${fileName}...`);
            
            await downloadImage(fullUrl, fileName);
            
            if (i < imageElements.length - 1) {
                console.log('Waiting 2 seconds...');
                await sleep(2000);
            }
        }

        console.log('--- Downloading Completed ---');
        console.log('All files have been successfully saved to the project folder!');

    } catch (error) {
        console.error('An error occurred while running the script:', error.message);
    }
})();