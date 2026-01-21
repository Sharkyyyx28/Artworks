import axios from 'axios';
import type { ArtworksResponse } from '../types';

const API_BASE_URL = 'https://api.artic.edu/api/v1';

export const fetchArtworks = async (page: number, limit: number = 12): Promise<ArtworksResponse> => {
    try {
        const response = await axios.get(`${API_BASE_URL}/artworks?page=${page}&limit=${limit}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching data:", error);
        throw error;
    }
};
