/* eslint-disable @typescript-eslint/no-explicit-any */
import { songsMetadata } from './albumUpload';
import axios, { AxiosResponse, AxiosError } from 'axios';
import { authService } from './auth';
import { mapLyricsList } from './lyrics/mappers';
import type { ListenStats } from './listen-stats';
import type { ShortsStats } from './shorts-stats';
import type { CreateLyricPayload, Lyric, UpdateLyricPayload } from './lyrics/types';

// API service for AsraPa backend
// For production, set VITE_API_BASE_URL in your environment to 'https://api.asrapa.com/api/v1'
// For local development, it defaults to 'http://localhost:4000/api/v1'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';

const AUTH_ROUTES = [
  '/auth/login',
  '/auth/signup',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/google',
  '/auth/facebook',
  '/auth/refresh-token',
  '/auth/check-email',
  '/auth/check-stage-name',
];

const isAuthRoute = (url?: string) => AUTH_ROUTES.some((route) => url?.includes(route));

let refreshPromise: Promise<string | null> | null = null;

const refreshAccessToken = async (): Promise<string | null> => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const response = await axios.post<AuthSuccessResponse>(
        `${API_BASE_URL}/artist/auth/refresh-token`,
        {},
        {
          withCredentials: true,
          headers: { 'Content-Type': 'application/json' },
        }
      );

      if (response.data.newAccessToken) {
        authService.updateAccessToken(response.data.newAccessToken, response.data.expiresIn);
        return response.data.newAccessToken;
      }

      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
  withCredentials: true,
});

// Request interceptor for logging and adding auth token
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available using the auth service
    const authHeader = authService.getAuthHeader();
    if (authHeader) {
      config.headers.Authorization = authHeader;
    }
    
    // Log request in development
    if (import.meta.env.DEV) {
      console.log('API Request:', config.method?.toUpperCase(), config.url, config.data || config.params);
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export interface ArtistSignupData {
  fullName: string;
  stageName: string;
  email: string;
  password: string;
  country: string;
  /** Ville au Tchad, pour le ciblage marketing local (Moundou, Sarh, Bongor, etc.). */
  city?: string;
  /** Numéro WhatsApp de l'artiste, affiché côté admin pour le contacter facilement. */
  whatsappNumber: string;
  /** Le backend attend ce champ sous le nom "termsAccepted", pas "agreeToTerms". */
  termsAccepted: boolean;
  /** Statut de l'artiste, détermine le tarif appliqué (indépendant vs labellisé). */
  artistType?: 'independent' | 'labelled';
  /** Renseignés uniquement si artistType === 'labelled', pour vérification manuelle avant validation. */
  labelName?: string;
  labelManagerName?: string;
  labelManagerContact?: string;
}

export interface ApiResponse<T> {
  status: string;
  message?: string;
  data?: T;
  expiresIn?: string | number;
  newAccessToken?: string;
  refreshToken?: string;
  success?: boolean;
  error?: string | {
    statusCode: number;
    status: string;
    isOperational: boolean;
  };
}

export interface AuthSuccessResponse {
  status: string;
  message?: string;
  newAccessToken: string;
  refreshToken?: string;
  expiresIn?: string;
  data?: {
    artist: Record<string, unknown>;
    isNewUser?: boolean;
  };
}

export interface ArtistSignupResponse {
  id: string;
  fullName: string;
  stageName: string;
  email: string;
  country: string;
  createdAt: string;
  token?: string;
  expiresAt?: number;
  likes?: any[];
  followers?: any[];
}

export interface SongUploadResponse {
  song: {
    _id: string;
    title: string;
    duration: number;
    album?: string;
    artist: string;
    genre: string;
    songUrl: string;
    coverPhotoUrl: string;
    collaborators?: string[];
    isExplicit: boolean;
    createdAt: string;
  };
}

export interface AlbumUploadResponse {
  album: {
    _id: string;
    title: string;
    releaseDate: string;
    explicit: boolean;
    genre: string;
    caption: string;
    coverPhotoUrl: string;
    artist: string;
    status: string;
    songs: string[];
    createdAt: string;
  };
}

export interface UploadedSong {
  _id: string;
  title: string;
  duration: number;
  releaseDate: string;
  album?: {
    _id?: string;
    title: string;
    isDeleted?: boolean;
  } | string;
  genre: {
    _id?: string;
    name: string;
  };
  songUrl: string;
  coverPhotoUrl: string;
  downloads: number;
  streams: number;
  explicit: boolean;
  lyrics?: string;
  isSingle?: boolean;
  isDeleted?: boolean;
  createdAt: string;
}

export interface UploadedSongsResponse {
  status: string;
  results: number;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalSongs: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    limit: number;
  };
  data: {
    songs: UploadedSong[];
  };
}

export interface DeletedSong extends UploadedSong {
  deletedAt?: string;
  permanentDeletionAt: string | null;
  restoreAllowed: boolean;
  retentionDays?: number;
  album?: {
    _id?: string;
    title: string;
    isDeleted?: boolean;
  };
}

export interface DeletedSongsResponse {
  status: string;
  results: number;
  retentionDays: number;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalSongs: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    limit: number;
  };
  data: {
    songs: DeletedSong[];
  };
}

export interface SoftDeleteSongResponse {
  status: string;
  message: string;
  retentionDays?: number;
  data?: {
    songId: string;
    permanentDeletionAt: string | null;
  };
}

export interface UploadedAlbum {
  _id: string;
  title: string;
  releaseDate: string;
  coverPhotoUrl: string;
  genre: {
    _id?: string;
    name: string;
  };
  explicit?: boolean;
  caption: string;
  status: string;
  scheduling: {
    releaseStatus: string;
  };
  isDeleted: boolean;
  moderation: {
    moderationStatus: string;
    isExplicit?: boolean;
  };
  likesCount: number;
  songsCount: number;
  createdAt: string;
}

export interface UploadedAlbumsResponse {
  status: string;
  results: number;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalAlbums: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    limit: number;
  };
  data: {
    albums: UploadedAlbum[];
  };
}

export interface AlbumDetailTrack {
  _id: string;
  title: string;
  duration: number;
  songUrl?: string;
  coverPhotoUrl?: string;
  downloads?: number;
  streams?: number;
  status?: string;
}

export interface AlbumDetail {
  _id: string;
  title: string;
  releaseDate: string;
  coverPhotoUrl: string;
  caption?: string;
  status: string;
  genre?: { _id?: string; name: string };
  songs: AlbumDetailTrack[];
  analytics?: {
    songsCount: number;
    totalStreams?: number;
    totalDownloads?: number;
  };
}

export interface AlbumDetailResponse {
  status: string;
  data: {
    album: AlbumDetail;
  };
}

export interface Artist {
  _id: string;
  stageName: string;
  fullName: string;
  bio: string;
  genre: string;
  followers: Array<{
    _id: string;
    username: string;
  }>;
  likes: Array<{
    _id: string;
    username: string;
  }>;
  createdAt: string;
  __v: number;
}

export interface Genre {
  _id?: string;
  id?: string;
  genreId?: string;
  name: string;
  description?: string;
  createdBy?: string;
  isActive?: boolean;
  __v?: number;
}

const extractIdValue = (value: unknown): string | undefined => {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.$oid === 'string') return obj.$oid.trim();
    if (typeof obj._id === 'string') return obj._id.trim();
    if (typeof obj.id === 'string') return obj.id.trim();
  }
  return undefined;
};

export const extractGenreId = (raw: unknown): string => {
  if (typeof raw === 'string') return raw.trim();
  if (!raw || typeof raw !== 'object') return '';

  const record = raw as Record<string, unknown>;
  const source =
    record.genre && typeof record.genre === 'object'
      ? (record.genre as Record<string, unknown>)
      : record;

  return (
    extractIdValue(source._id) ??
    extractIdValue(source.id) ??
    extractIdValue(source.genreId) ??
    ''
  );
};

export const getGenreId = (genre: Genre): string => extractGenreId(genre);

const normalizeGenre = (raw: unknown): Genre => {
  const id = extractGenreId(raw);
  const record =
    raw && typeof raw === 'object'
      ? ((raw as Record<string, unknown>).genre ?? raw) as Record<string, unknown>
      : {};

  return {
    _id: id || undefined,
    id: id || undefined,
    genreId: id || undefined,
    name: typeof record.name === 'string' ? record.name : '',
    description: typeof record.description === 'string' ? record.description : undefined,
    createdBy: typeof record.createdBy === 'string' ? record.createdBy : undefined,
    isActive: typeof record.isActive === 'boolean' ? record.isActive : undefined,
    __v: typeof record.__v === 'number' ? record.__v : undefined,
  };
};

const parseGenresPayload = (payload: unknown): Genre[] => {
  if (!payload || typeof payload !== 'object') return [];

  const root = payload as Record<string, unknown>;
  const data = root.data;

  if (Array.isArray(data)) {
    return data.map(normalizeGenre).filter((genre) => genre.name);
  }

  if (data && typeof data === 'object') {
    const dataRecord = data as Record<string, unknown>;
    const collections = [dataRecord.genres, dataRecord.genre];
    for (const collection of collections) {
      if (Array.isArray(collection)) {
        return collection.map(normalizeGenre).filter((genre) => genre.name);
      }
    }
  }

  if (Array.isArray(root.genres)) {
    return root.genres.map(normalizeGenre).filter((genre) => genre.name);
  }

  return [];
};

const assertGenreId = (genreId: string): string => {
  const id = genreId.trim();
  if (!id || id === 'genres' || id === 'undefined' || id === 'null') {
    throw new ApiError(
      'Identifiant de genre manquant ou invalide. Actualisez la page et réessayez.',
      400
    );
  }
  return id;
};

export interface ArtistsResponse {
  status: string;
  results: number;
  data: {
    artists: Artist[];
  };
}

export interface GenresResponse {
  status: string;
  results: number;
  data: {
    genres: Genre[];
  };
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
     
    public data?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Axios response interceptor for error handling and logging
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log('API Response:', response.status, response.config.url, response.data);
    }
    return response;
  },
  async (error: AxiosError) => {
    // Log error in development
    if (import.meta.env.DEV) {
      console.error('API Error:', error.response?.status, error.config?.url, error.response?.data);
    }
    
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data as Record<string, unknown>;
      
      // Handle authentication errors
      if (status === 401) {
        const originalRequest = error.config;

        if (isAuthRoute(originalRequest?.url)) {
          throw new ApiError(
            (errorData?.message as string) || 'Authentication failed.',
            status,
            errorData
          );
        }

        if (originalRequest && !(originalRequest as { _retry?: boolean })._retry) {
          (originalRequest as { _retry?: boolean })._retry = true;
          const newToken = await refreshAccessToken();

          if (newToken) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          }
        }

        authService.clearAuthData();

        if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
          window.location.href = '/login';
        }

        throw new ApiError(
          'Votre session a expiré. Veuillez vous reconnecter.',
          status,
          errorData
        );
      }
      
      // Handle forbidden errors
      if (status === 403) {
        throw new ApiError(
          'Vous n\'avez pas la permission d\'effectuer cette action.',
          status,
          errorData
        );
      }
      
      // Handle other server errors
      throw new ApiError(
        (errorData?.message as string) || `HTTP error! status: ${status}`,
        status,
        errorData
      );
    } else if (error.request) {
      console.error('Network error:', error.request);
      // Network error
      throw new ApiError(
        'Erreur réseau. Vérifiez votre connexion.',
        0
      );
    } else {
      // Other error
      throw new ApiError(
        'Une erreur inattendue s\'est produite.',
        0
      );
    }
  }
);

/** Chiffres publics de la plateforme (GET /settings/landing-stats, cache serveur de 5 min). */
export interface LandingStats {
  songs: number;
  artists: number;
  listeners: number;
  cities: number;
}

export const api = {
  async signupArtist(data: ArtistSignupData): Promise<AuthSuccessResponse> {
    try {
      const response: AxiosResponse<AuthSuccessResponse> = await apiClient.post('/artist/auth/signup', data);
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau. Vérifiez votre connexion.',
        0
      );
    }
  },

  async checkEmailAvailability(email: string): Promise<{ available: boolean }> {
    try {
      const response: AxiosResponse<{ available: boolean }> = await apiClient.post('/artist/auth/check-email', { email });
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau. Vérifiez votre connexion.',
        0
      );
    }
  },

  async checkStageNameAvailability(stageName: string): Promise<{ available: boolean }> {
    try {
      const response: AxiosResponse<{ available: boolean }> = await apiClient.post('/artist/auth/check-stage-name', {
        stageName
      });
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau. Vérifiez votre connexion.',
        0
      );
    }
  },

  async loginArtist(credentials: {
    emailOrStageName: string;
    password: string;
  }): Promise<AuthSuccessResponse> {
    try {
      const response: AxiosResponse<AuthSuccessResponse> = await apiClient.post(
        '/artist/auth/login',
        credentials
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau. Vérifiez votre connexion.',
        0
      );
    }
  },

  async requestPasswordReset(email: string): Promise<{ status: string; message: string }> {
    return this.forgotPassword(email);
  },

  async forgotPassword(email: string): Promise<{ status: string; message: string }> {
    try {
      const response = await apiClient.post<{ status: string; message: string }>(
        '/artist/auth/forgot-password',
        { email }
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau. Vérifiez votre connexion.',
        0
      );
    }
  },

  async resetPassword(data: {
    otp: string;
    password: string;
    passwordConfirm: string;
  }): Promise<AuthSuccessResponse> {
    try {
      const response: AxiosResponse<AuthSuccessResponse> = await apiClient.patch(
        '/artist/auth/reset-password',
        data
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau. Vérifiez votre connexion.',
        0
      );
    }
  },

  async googleAuth(data: { idToken: string; stageName?: string }): Promise<AuthSuccessResponse> {
    try {
      const response: AxiosResponse<AuthSuccessResponse> = await apiClient.post(
        '/artist/auth/google',
        data
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau. Vérifiez votre connexion.',
        0
      );
    }
  },

  async facebookAuth(data: {
    accessToken: string;
    stageName?: string;
  }): Promise<AuthSuccessResponse> {
    try {
      const response: AxiosResponse<AuthSuccessResponse> = await apiClient.post(
        '/artist/auth/facebook',
        data
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau. Vérifiez votre connexion.',
        0
      );
    }
  },

  async refreshToken(): Promise<AuthSuccessResponse> {
    try {
      const response: AxiosResponse<AuthSuccessResponse> = await apiClient.post(
        '/artist/auth/refresh-token'
      );
      if (response.data.newAccessToken) {
        authService.updateAccessToken(response.data.newAccessToken, response.data.expiresIn);
      }
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau. Vérifiez votre connexion.',
        0
      );
    }
  },

  async uploadSingleSong(formData: FormData): Promise<ApiResponse<SongUploadResponse>> {
    try {
      // Un fichier audio peut largement dépasser le délai par défaut de l'API (60s)
      // sur une connexion lente — d'où le délai plus long ici.
      const response: AxiosResponse<ApiResponse<SongUploadResponse>> = await apiClient.post('/artist/upload-songs', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 600000,
      });
      return response.data;
    } catch (error: any) {
      if (error instanceof ApiError) {
        throw error;
      }
      // ECONNABORTED (timeout) doit être vérifié avant "error.request" : axios pose
      // aussi error.request sur un timeout, donc l'ordre inverse masquerait le vrai
      // message de dépassement de délai derrière un message réseau générique.
      if (error.code === 'ECONNABORTED') {
        console.error('Request timeout:', error.message);
        throw new ApiError(
          'Le téléversement du titre a expiré. Réessayez avec un fichier plus léger ou vérifiez votre connexion.',
          0
        );
      } else if (error.response) {
        console.error('Response error:', error.response.data);
        throw new ApiError(
          error.response.data?.message || 'Échec du téléversement du titre',
          error.response.status
        );
      } else if (error.request) {
        throw new ApiError(
          'Erreur réseau pendant le téléversement du titre. Vérifiez votre connexion.',
          0
        );
      } else {
        throw new ApiError(
          'Une erreur inattendue s\'est produite pendant le téléversement du titre.',
          0
        );
      }
    }
  },

  /** Endpoint pas encore confirmé côté backend au moment de l'écriture — à valider avec le développeur. */
  async uploadPodcastEpisode(formData: FormData): Promise<ApiResponse<{ message: string }>> {
    try {
      const response: AxiosResponse<ApiResponse<{ message: string }>> = await apiClient.post('/artist/upload-podcast', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau pendant le téléversement de l\'épisode. Vérifiez votre connexion.',
        0
      );
    }
  },

  /** Endpoint pas encore confirmé côté backend au moment de l'écriture — à valider avec le développeur. */
  async uploadSketch(formData: FormData): Promise<ApiResponse<{ message: string }>> {
    try {
      const response: AxiosResponse<ApiResponse<{ message: string }>> = await apiClient.post('/artist/upload-sketch', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau pendant le téléversement du sketch. Vérifiez votre connexion.',
        0
      );
    }
  },

  async getArtistMe(): Promise<ApiResponse<{ artist: Record<string, unknown> }>> {
    try {
      const response: AxiosResponse<ApiResponse<{ artist: Record<string, unknown> }>> =
        await apiClient.get('/artist/me');
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors du chargement du profil. Vérifiez votre connexion.',
        0
      );
    }
  },

  async updateArtistProfile(data: {
    fullName?: string;
    stageName?: string;
    email?: string;
    whatsappNumber?: string;
    hometown?: string;
    country?: string;
    city?: string;
    website?: string;
    bio?: string;
    twitter?: string;
    facebook?: string;
    instagram?: string;
    youtube?: string;
    tiktok?: string;
    bannerImageUrl?: string;
    profilePicture?: string;
  }): Promise<ApiResponse<{ artist: Record<string, unknown> }>> {
    try {
      const response: AxiosResponse<ApiResponse<{ artist: Record<string, unknown> }>> = await apiClient.patch(
        '/artist/update-me',
        data
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau pendant la mise à jour du profil. Vérifiez votre connexion.',
        0
      );
    }
  },

  async changePassword(data: {
    passwordCurrent: string;
    password: string;
  }): Promise<ApiResponse<{ message: string }>> {
    try {
      const response: AxiosResponse<ApiResponse<{ message: string }>> = await apiClient.patch(
        '/artist/auth/update-password',
        data
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau pendant le changement de mot de passe. Vérifiez votre connexion.',
        0
      );
    }
  },

  async updateProfilePhoto(file: File): Promise<ApiResponse<{ artist: Record<string, unknown> }>> {
    try {
      const formData = new FormData();
      formData.append('artistProfilePicture', file);
      const response: AxiosResponse<ApiResponse<{ artist: Record<string, unknown> }>> = await apiClient.patch(
        '/artist/upload-profile-image',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau pendant la mise à jour de la photo de profil. Vérifiez votre connexion.',
        0
      );
    }
  },

  async updateBannerImage(file: File): Promise<ApiResponse<{ artist: Record<string, unknown> }>> {
    try {
      const formData = new FormData();
      formData.append('artistBannerPicture', file);
      const response: AxiosResponse<ApiResponse<{ artist: Record<string, unknown> }>> = await apiClient.patch(
        '/artist/upload-banner-image',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau pendant la mise à jour de la bannière. Vérifiez votre connexion.',
        0
      );
    }
  },

  async getAllArtists(): Promise<ArtistsResponse> {
    try {
      const response: AxiosResponse<ArtistsResponse> = await apiClient.get('/artist');
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors du chargement des artistes. Vérifiez votre connexion.',
        0
      );
    }
  },

  async getArtistGenres(): Promise<GenresResponse> {
    try {
      const response: AxiosResponse<GenresResponse> = await apiClient.get('/artist/genres');
      const genres = parseGenresPayload(response.data);
      return {
        ...response.data,
        results: genres.length,
        data: { genres },
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors du chargement des genres. Vérifiez votre connexion.',
        0
      );
    }
  },

  async getPlatformGenres(): Promise<GenresResponse> {
    try {
      const response: AxiosResponse<GenresResponse> = await apiClient.get('/genres');
      const genres = parseGenresPayload(response.data);
      return {
        ...response.data,
        results: genres.length,
        data: { genres },
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors du chargement des genres. Vérifiez votre connexion.',
        0
      );
    }
  },

  async getAllGenres(): Promise<GenresResponse> {
    return this.getPlatformGenres();
  },

  async createGenre(name: string, description?: string): Promise<ApiResponse<{ genre: Genre }>> {
    try {
      const response: AxiosResponse<ApiResponse<{ genre: Genre }>> = await apiClient.post('/artist/genres', {
        name,
        ...(description ? { description } : {}),
      });
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors de la création du genre. Vérifiez votre connexion.',
        0
      );
    }
  },

  async updateGenre(
    genreId: string,
    data: { name?: string; description?: string }
  ): Promise<ApiResponse<{ genre: Genre }>> {
    try {
      const id = assertGenreId(genreId);
      const response: AxiosResponse<ApiResponse<{ genre: Genre }>> = await apiClient.patch(
        `/artist/genres/${id}`,
        data
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors de la modification du genre. Vérifiez votre connexion.',
        0
      );
    }
  },

  async deleteGenre(genreId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const id = assertGenreId(genreId);
      const response: AxiosResponse<ApiResponse<{ message: string }>> = await apiClient.delete(
        `/artist/genres/${id}`
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors de la suppression du genre. Vérifiez votre connexion.',
        0
      );
    }
  },

  async uploadAlbum(formData: FormData, onPart?: (part: number) => void): Promise<ApiResponse<AlbumUploadResponse>> {
    try {
      // La pochette et une chanson peuvent dépasser le délai habituel (60 s) sur une connexion lente.
      const response: AxiosResponse<ApiResponse<AlbumUploadResponse>> = await apiClient.post('/artist/create-album', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 600000,
        onUploadProgress: (event) => onPart?.(event.progress ?? 0),
      });
      return response.data;
    } catch (error: any) {
      console.error('Album upload error:', error);
      if (error instanceof ApiError) {
        throw error;
      }
      // ECONNABORTED (timeout) doit être vérifié avant "error.request" : axios pose
      // aussi error.request sur un timeout, donc l'ordre inverse masquait toujours
      // le vrai message de dépassement de délai derrière un message réseau générique.
      if (error.code === 'ECONNABORTED') {
        console.error('Request timeout:', error.message);
        throw new ApiError(
          'Le téléversement de l\'album a expiré. Réessayez avec des fichiers plus légers ou vérifiez votre connexion.',
          0
        );
      } else if (error.response) {
        console.error('Response error:', error.response.data);
        throw new ApiError(
          error.response.data?.message || 'Échec du téléversement de l\'album',
          error.response.status
        );
      } else if (error.request) {
        console.error('Network error:', error.request);
        throw new ApiError(
          'Erreur réseau pendant le téléversement de l\'album. Vérifiez votre connexion.',
          0
        );
      } else {
        console.error('Unexpected error:', error.message);
        throw new ApiError(
          'Une erreur inattendue s\'est produite pendant le téléversement de l\'album.',
          0
        );
      }
    }
  },

  async getUploadedSongs(
    page: number = 1,
    limit: number = 20,
    sort: string = 'createdAt',
    order: string = 'desc',
    albumId?: string
  ): Promise<UploadedSongsResponse> {
    try {
      const response: AxiosResponse<UploadedSongsResponse> = await apiClient.get('/artist/uploaded-songs', {
        params: {
          page,
          limit,
          sort,
          order,
          ...(albumId ? { album: albumId } : {}),
        },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors du chargement de vos titres. Vérifiez votre connexion.',
        0
      );
    }
  },

  async getUploadedAlbums(page: number = 1, limit: number = 20, sort: string = 'createdAt', order: string = 'desc'): Promise<UploadedAlbumsResponse> {
    try {
      const response: AxiosResponse<UploadedAlbumsResponse> = await apiClient.get('/artist/uploaded-albums', {
        params: { page, limit, sort, order }
      });
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors du chargement de vos albums. Vérifiez votre connexion.',
        0
      );
    }
  },

  async getAlbumById(albumId: string): Promise<AlbumDetailResponse> {
    try {
      const response: AxiosResponse<AlbumDetailResponse> = await apiClient.get(
        `/artist/albums/${albumId}`
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors du chargement de l\'album. Vérifiez votre connexion.',
        0
      );
    }
  },

  /** All catalog tracks for one album (paginates uploaded-songs?album=). */
  async getUploadedSongsForAlbum(albumId: string): Promise<UploadedSong[]> {
    const songs: UploadedSong[] = [];
    let page = 1;
    let hasNextPage = true;

    while (hasNextPage) {
      const response = await this.getUploadedSongs(page, 100, 'createdAt', 'asc', albumId);
      songs.push(...(response.data?.songs ?? []));
      hasNextPage = response.pagination?.hasNextPage ?? false;
      page += 1;
      if (page > 50) break;
    }

    return songs;
  },

  async updateSong(songId: string, data: {
    title?: string;
    duration?: number;
    genreId?: string;
    explicit?: boolean;
    lyrics?: string;
    releaseDate?: string;
    collaborators?: string[];
    coverPhoto?: File;
  }): Promise<ApiResponse<{ message: string }>> {
    try {
      const hasFile = Boolean(data.coverPhoto);

      if (hasFile) {
        const formData = new FormData();
        if (data.title !== undefined) formData.append('title', data.title);
        if (data.duration !== undefined) formData.append('duration', String(data.duration));
        if (data.genreId) formData.append('genreId', data.genreId);
        if (data.explicit !== undefined) formData.append('explicit', String(data.explicit));
        if (data.lyrics !== undefined) formData.append('lyrics', data.lyrics);
        if (data.releaseDate !== undefined) formData.append('releaseDate', data.releaseDate);
        if (data.collaborators?.length) formData.append('collaborators', JSON.stringify(data.collaborators));
        if (data.coverPhoto) formData.append('coverPhoto', data.coverPhoto);

        const response: AxiosResponse<ApiResponse<{ message: string }>> = await apiClient.patch(
          `/artist/songs/${songId}`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        return response.data;
      }

      const payload: Record<string, unknown> = {};
      if (data.title !== undefined) payload.title = data.title;
      if (data.duration !== undefined) payload.duration = data.duration;
      if (data.genreId) payload.genreId = data.genreId;
      if (data.explicit !== undefined) payload.explicit = data.explicit;
      if (data.lyrics !== undefined) payload.lyrics = data.lyrics;
      if (data.releaseDate !== undefined) payload.releaseDate = data.releaseDate;
      if (data.collaborators?.length) payload.collaborators = data.collaborators;

      const response: AxiosResponse<ApiResponse<{ message: string }>> = await apiClient.patch(
        `/artist/songs/${songId}`,
        payload
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors de la modification du titre. Vérifiez votre connexion.',
        0
      );
    }
  },

  /** Ajoute une chanson à un album. Renvoyée deux fois, elle n'y entre qu'une fois. */
  async addAlbumSong(albumId: string, file: File, explicit: boolean, onPart?: (part: number) => void): Promise<void> {
    const formData = new FormData();
    formData.append('newSongs', songsMetadata([file], explicit));
    formData.append('songFiles', file);
    try {
      await apiClient.patch(`/artist/albums/${albumId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 600000,
        onUploadProgress: (event) => onPart?.(event.progress ?? 0),
      });
    } catch (error: any) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(
        error.response?.data?.message || 'Le réseau a coupé pendant l\'envoi de la chanson.',
        error.response?.status ?? 0
      );
    }
  },

  /** Album créé à l'instant sous ce titre : le serveur l'a reçu, mais sa réponse s'est perdue en route. */
  async findJustCreatedAlbum(title: string): Promise<string | null> {
    try {
      const { data } = await this.getUploadedAlbums(1, 5);
      const recent = Date.now() - 20 * 60 * 1000;
      const album = data.albums.find((a) => a.title === title.trim() && new Date(a.createdAt).getTime() > recent);
      return album?._id ?? null;
    } catch {
      return null;
    }
  },

  async updateAlbum(albumId: string, data: {
    title?: string;
    releaseDate?: string;
    genreId?: string;
    explicit?: boolean;
    caption?: string;
    coverPhoto?: File;
    /** Titres déjà téléversés (hors de cet album) à y rattacher. */
    existingSongIds?: string[];
  }): Promise<ApiResponse<{ message: string }>> {
    try {
      const hasFiles = Boolean(data.coverPhoto);

      if (hasFiles) {
        const formData = new FormData();
        if (data.title !== undefined) formData.append('title', data.title);
        if (data.releaseDate) formData.append('releaseDate', data.releaseDate);
        if (data.genreId) formData.append('genreId', data.genreId);
        if (data.explicit !== undefined) formData.append('explicit', String(data.explicit));
        if (data.caption !== undefined) formData.append('caption', data.caption);
        if (data.coverPhoto) formData.append('coverPhoto', data.coverPhoto);
        if (data.existingSongIds?.length) formData.append('existingSongIds', data.existingSongIds.join(','));

        const response: AxiosResponse<ApiResponse<{ message: string }>> = await apiClient.patch(
          `/artist/albums/${albumId}`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 600000 }
        );
        return response.data;
      }

      const payload: Record<string, unknown> = {};
      if (data.title !== undefined) payload.title = data.title;
      if (data.releaseDate) payload.releaseDate = data.releaseDate;
      if (data.genreId) payload.genreId = data.genreId;
      if (data.explicit !== undefined) payload.explicit = data.explicit;
      if (data.caption !== undefined) payload.caption = data.caption;
      if (data.existingSongIds?.length) payload.existingSongIds = data.existingSongIds;

      const response: AxiosResponse<ApiResponse<{ message: string }>> = await apiClient.patch(
        `/artist/albums/${albumId}`,
        payload
      );
      return response.data;
    } catch (error: any) {
      if (error instanceof ApiError) {
        throw error;
      }
      if (error.code === 'ECONNABORTED') {
        throw new ApiError(
          'La modification de l\'album a expiré. Réessayez avec moins de fichiers ou vérifiez votre connexion.',
          0
        );
      } else if (error.response) {
        throw new ApiError(
          error.response.data?.message || 'Échec de la modification de l\'album',
          error.response.status
        );
      }
      throw new ApiError(
        'Erreur réseau lors de la modification de l\'album. Vérifiez votre connexion.',
        0
      );
    }
  },

  async getDeletedSongs(page: number = 1, limit: number = 50): Promise<DeletedSongsResponse> {
    try {
      const response: AxiosResponse<DeletedSongsResponse> = await apiClient.get('/artist/deleted-songs', {
        params: { page, limit },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors du chargement de la corbeille. Vérifiez votre connexion.',
        0
      );
    }
  },

  async restoreSong(songId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response: AxiosResponse<ApiResponse<{ message: string }>> = await apiClient.patch(
        `/artist/songs/${songId}/restore`
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors de la restauration du titre. Vérifiez votre connexion.',
        0
      );
    }
  },

  async permanentlyDeleteSong(songId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response: AxiosResponse<ApiResponse<{ message: string }>> = await apiClient.delete(
        `/artist/songs/${songId}/permanent`
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors de la suppression définitive. Vérifiez votre connexion.',
        0
      );
    }
  },

  async deleteSong(songId: string): Promise<SoftDeleteSongResponse> {
    try {
      const response: AxiosResponse<SoftDeleteSongResponse> = await apiClient.delete(
        `/artist/songs/${songId}`
      );
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors de la suppression du titre. Vérifiez votre connexion.',
        0
      );
    }
  },

  async deleteAlbum(albumId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response: AxiosResponse<ApiResponse<{ message: string }>> = await apiClient.delete(`/artist/albums/${albumId}`);
      return response.data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors de la suppression de l\'album. Vérifiez votre connexion et réessayez.',
        0
      );
    }
  },

  async getSongLyrics(songId: string, language?: string): Promise<Lyric[]> {
    const params = language ? { language } : undefined;
    const artistLyricsUrl = `/artist/songs/${songId}/lyrics`;

    const isExpressRouteMissing404 = (err: unknown): boolean => {
      if (!(err instanceof ApiError) || err.status !== 404) return false;
      const data = err.data as Record<string, unknown> | undefined;
      const message = String(data?.message ?? err.message ?? '');
      return message.includes("Can't find") && message.includes('on this server');
    };

    try {
      try {
        const response: AxiosResponse<unknown> = await apiClient.get(artistLyricsUrl, { params });
        return mapLyricsList(response.data, songId);
      } catch (artistRouteError) {
        if (!isExpressRouteMissing404(artistRouteError)) {
          throw artistRouteError;
        }
        const response: AxiosResponse<unknown> = await apiClient.get(`/songs/${songId}/lyrics`, {
          params,
        });
        return mapLyricsList(response.data, songId);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors du chargement des paroles. Vérifiez votre connexion.',
        0
      );
    }
  },

  async createSongLyrics(songId: string, payload: CreateLyricPayload): Promise<Lyric[]> {
    try {
      const response: AxiosResponse<unknown> = await apiClient.post(
        `/artist/songs/${songId}/lyrics`,
        payload
      );
      return mapLyricsList(response.data, songId);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors de l\'enregistrement des paroles. Vérifiez votre connexion.',
        0
      );
    }
  },

  async updateSongLyrics(songId: string, language: string, payload: UpdateLyricPayload): Promise<Lyric[]> {
    try {
      const response: AxiosResponse<unknown> = await apiClient.patch(
        `/artist/songs/${songId}/lyrics`,
        payload,
        { params: { language } }
      );
      return mapLyricsList(response.data, songId);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors de la mise à jour des paroles. Vérifiez votre connexion.',
        0
      );
    }
  },

  /** Route publique, sans authentification. */
  async getLandingStats(): Promise<LandingStats> {
    const response: AxiosResponse<ApiResponse<LandingStats>> = await apiClient.get('/settings/landing-stats');
    const data = response.data?.data;
    if (
      response.data?.status !== 'success' ||
      !data ||
      !['songs', 'artists', 'cities'].every((key) => typeof data[key as keyof LandingStats] === 'number')
    ) {
      throw new ApiError('Chiffres indisponibles.', response.status);
    }
    return data;
  },

  /** Route publique, sans authentification. Renvoie la réponse brute ; voir lib/landing-spotlight.ts. */
  async getPublicSettings<T>(path: string): Promise<ApiResponse<T>> {
    const response: AxiosResponse<ApiResponse<T>> = await apiClient.get(`/settings/${path}`);
    return response.data;
  },

  /** Statistiques du journal des écoutes ; voir lib/listen-stats.ts. */
  async getListenStats(period: string): Promise<ListenStats> {
    const response: AxiosResponse<ApiResponse<ListenStats>> = await apiClient.get('/artist/analytics/listens', { params: { period } });
    return response.data.data as ListenStats;
  },

  /** « Mes titres en Shorts » ; voir lib/shorts-stats.ts. */
  async getShortsStats(): Promise<ShortsStats> {
    const response: AxiosResponse<ApiResponse<ShortsStats>> = await apiClient.get('/artist/analytics/shorts');
    return response.data.data as ShortsStats;
  },

  async deleteSongLyrics(songId: string, language: string): Promise<void> {
    try {
      await apiClient.delete(`/artist/songs/${songId}/lyrics`, {
        params: { language },
      });
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        'Erreur réseau lors de la suppression des paroles. Vérifiez votre connexion.',
        0
      );
    }
  },
};

