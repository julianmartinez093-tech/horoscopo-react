
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://dwshqpnmlyesjwnbjkpy.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR3c2hxcG5tbHllc2p3bmJqa3B5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwNjU0MjEsImV4cCI6MjExMTY0MTQyMX0.0dI3dmmwAEVbxmKllnibwvZ3JZATtNt2cTo9nzPQ_tI'

export const supabase = createClient(supabaseUrl, supabaseKey)