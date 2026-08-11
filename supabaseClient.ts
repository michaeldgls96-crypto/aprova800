import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gmizpurcpsuwkwxbczip.supabase.co';
const supabaseAnonKey = 'sb_publishable_Yeq8yUhnkWrIYQgr5AVyGg_S9GEvVhT';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);