import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Upload file gambar dari penyimpanan perangkat ke Supabase Storage
export async function uploadImageToStorage(file, folder = 'destinations') {
  const fileExt = file.name.split('.').pop();
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

  const { error } = await supabase.storage
    .from('kelana-jogja-media')
    .upload(fileName, file, { cacheControl: '3600', upsert: false });

  if (error) {
    console.error('Gagal upload gambar ke Supabase Storage:', error.message);
    return null;
  }

  const { data } = supabase.storage.from('kelana-jogja-media').getPublicUrl(fileName);
  return data.publicUrl;
}