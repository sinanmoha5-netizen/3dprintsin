import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

const modelsData = JSON.parse(fs.readFileSync('./src/data/models.json', 'utf8'));

const transformData = modelsData.map(m => ({
    name: m.name,
    description: m.description,
    category: m.category,
    stl_url: m.download_link,
    thumbnail_url: m.thumbnail_image,
    download_count: Math.floor(Math.random() * 5000) + 100, // Random starting download count
}));

async function seed() {
    const { data, error } = await supabase.from('models').insert(transformData).select();
    if (error) {
        console.error("Error inserting data: ", error);
        process.exit(1);
    }
    console.log("Inserted models successfully:", data.length);
}

seed();
