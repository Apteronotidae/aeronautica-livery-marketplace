export interface Aircraft { aircraft_id: number; model_name: string; category: string; icao_code: string | null; role_summary: string | null; description: string | null; template_spec: string | null; image_url: string | null; livery_count?: number; }
export interface Livery { livery_id: number; creator_id: number; compatible_aircraft: number; name: string; status: string; aircraft_name?: string; creator_username?: string; primary_image?: string | null; }
export interface Trader { trader_id: number; username: string; is_artist: boolean; is_verified: boolean; is_admin: boolean; }
