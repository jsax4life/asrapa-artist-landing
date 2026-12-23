import React, { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AppSidebar } from "@/components/dashboard-components/AppSidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/dashboard-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { UploadCloud, CheckCircle, XCircle, FileText, ChevronDown, X, Music, Disc, Podcast, Mic2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast"; // Added useToast
import { api, ApiError, Artist, Genre, UploadedSong, UploadedAlbum, getGenreId } from "@/lib/api"; // Import api, ApiError, Artist, Genre, UploadedSong, and UploadedAlbum
import { AUDIO_ACCEPT, MAX_ALBUM_SONGS, pickSongs, sendSongs, songsMetadata } from "@/lib/albumUpload";
import { useSongPickNotice } from "@/hooks/use-song-pick-notice";
import { useAuth } from "@/contexts/AuthContext"; // Import useAuth to get current user

interface UploadFormData {
  title: string;
  duration: number;
  albumId?: string;
  genreId: string;
  collaborators: string[]; // Array of artist IDs
  isExplicit: boolean;
  lyrics?: string;
  releaseDate: string;
}

interface AlbumFormData {
  title: string;
  releaseDate: string;
  explicit: boolean;
  genreId: string;
  caption?: string;
  existingSongIds: string[]; // Array of selected song IDs
  newSongs: Array<{
    title: string;
    duration: number;
    collaborators?: string[];
    isExplicit: boolean;
    lyrics?: string;
  }>;
}

interface ContentFormData {
  title: string;
  description: string;
}

type UploadType = 'single' | 'album' | 'podcast' | 'sketch';

const openDatePicker = (event: React.FocusEvent<HTMLInputElement> | React.MouseEvent<HTMLInputElement>) => {
  event.currentTarget.showPicker?.();
};

const Upload = () => {
  const { t } = useTranslation();
  const [uploadType, setUploadType] = useState<UploadType>('single');
  const [songFile, setSongFile] = useState<File | null>(null);
  const [coverPhotoFile, setCoverPhotoFile] = useState<File | null>(null);
  const [albumCoverPhotoFile, setAlbumCoverPhotoFile] = useState<File | null>(null);
  const [newSongFiles, setNewSongFiles] = useState<File[]>([]);
  /** Album créé dont toutes les chansons ne sont pas encore arrivées. */
  const [albumInProgress, setAlbumInProgress] = useState<{ id: string; done: number; total: number } | null>(null);
  const [albumProgress, setAlbumProgress] = useState<{ current: number; total: number; percent: number } | null>(null);
  const [contentAudioFile, setContentAudioFile] = useState<File | null>(null);
  const [contentCoverPhotoFile, setContentCoverPhotoFile] = useState<File | null>(null);
  const [contentFormData, setContentFormData] = useState<ContentFormData>({ title: '', description: '' });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [uploadedSongs, setUploadedSongs] = useState<UploadedSong[]>([]);
  const [albums, setAlbums] = useState<UploadedAlbum[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [genreOpen, setGenreOpen] = useState(false);
  const [collaboratorsOpen, setCollaboratorsOpen] = useState(false);
  const [existingSongsOpen, setExistingSongsOpen] = useState(false);
  const [formData, setFormData] = useState<UploadFormData>({
    title: '',
    duration: 0,
    genreId: '',
    isExplicit: false,
    collaborators: [],
    lyrics: '',
    releaseDate: '',
  });
  const [albumFormData, setAlbumFormData] = useState<AlbumFormData>({
    title: '',
    releaseDate: '',
    explicit: false,
    genreId: '',
    caption: '',
    existingSongIds: [],
    newSongs: [],
  });
  const { toast } = useToast(); // Added useToast
  const { user } = useAuth(); // Get current user data
  const noticeIgnoredSongs = useSongPickNotice();

  // Fetch artists and genres on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoadingData(true);
        const [artistsResponse, genresResponse, uploadedSongsResponse, uploadedAlbumsResponse] = await Promise.all([
          api.getAllArtists(),
          api.getPlatformGenres(),
          api.getUploadedSongs(1, 100), // Fetch up to 100 songs for the dropdown
          api.getUploadedAlbums(1, 100) // Fetch up to 100 albums for the dropdown
        ]);

        if (artistsResponse.status === 'success' && artistsResponse.data) {
          setArtists(artistsResponse.data.artists);
        }

        if (genresResponse.status === 'success' && genresResponse.data) {
          setGenres(genresResponse.data.genres);
        }

        if (uploadedSongsResponse.status === 'success' && uploadedSongsResponse.data) {
          setUploadedSongs(uploadedSongsResponse.data.songs);
        }

        if (uploadedAlbumsResponse.status === 'success' && uploadedAlbumsResponse.data) {
          setAlbums(uploadedAlbumsResponse.data.albums);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast({
          title: t('uploadPage.toast.loadErrorTitle'),
          description: t('uploadPage.toast.loadErrorDescription'),
          variant: "destructive",
        });
      } finally {
        setIsLoadingData(false);
      }
    };

    fetchData();
  }, [toast]);

  const handleSongFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      if (!file.type.startsWith('audio/')) {
        toast({
          title: t('uploadPage.toast.invalidFileTypeTitle'),
          description: t('uploadPage.toast.invalidAudioFileDescription'),
          variant: "destructive",
        });
        setSongFile(null);
        return;
      }
      setSongFile(file);
      setUploadProgress(0);
      setUploadComplete(false);
    }
  }, [toast]);

  const handleCoverPhotoChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      if (!file.type.startsWith('image/')) {
        toast({
          title: t('uploadPage.toast.invalidFileTypeTitle'),
          description: t('uploadPage.toast.invalidImageFileDescription'),
          variant: "destructive",
        });
        setCoverPhotoFile(null);
        return;
      }
      setCoverPhotoFile(file);
    }
  }, [toast]);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  }, []);

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      const droppedFile = event.dataTransfer.files[0];
      if (droppedFile.type.startsWith('audio/')) {
        setSongFile(droppedFile);
        setUploadProgress(0);
        setUploadComplete(false);
      } else if (droppedFile.type.startsWith('image/')) {
        setCoverPhotoFile(droppedFile);
      } else {
        toast({
          title: t('uploadPage.toast.unsupportedFileTypeTitle'),
          description: t('uploadPage.toast.unsupportedFileTypeDescription'),
          variant: "destructive",
        });
      }
    }
  }, [toast]);

  const handleFormChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'duration' ? Number(value) : value }));
  }, []);

  const handleSelectChange = useCallback((name: keyof UploadFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    if (!songFile) {
      toast({
        title: t('uploadPage.toast.missingAudioFileTitle'),
        description: t('uploadPage.toast.missingAudioFileDescription'),
        variant: "destructive",
      });
      return;
    }
    if (!coverPhotoFile) {
      toast({
        title: t('uploadPage.toast.missingCoverPhotoTitle'),
        description: t('uploadPage.toast.missingCoverPhotoSongDescription'),
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const formDataToSend = new FormData();
    formDataToSend.append('title', formData.title);
    formDataToSend.append('duration', formData.duration.toString());
    formDataToSend.append('releaseDate', formData.releaseDate);
    formDataToSend.append('genreId', formData.genreId);
    formDataToSend.append('isExplicit', formData.isExplicit.toString());
    if (formData.albumId) formDataToSend.append('albumId', formData.albumId);
    if (formData.collaborators.length > 0) formDataToSend.append('collaborators', JSON.stringify(formData.collaborators));
    if (formData.lyrics) formDataToSend.append('lyrics', formData.lyrics);
    formDataToSend.append('songFile', songFile);
    formDataToSend.append('coverPhoto', coverPhotoFile);

    try {
      await api.uploadSingleSong(formDataToSend);
      setUploadComplete(true);
      toast({
        title: t('uploadPage.toast.uploadSuccessTitle'),
        description: t('uploadPage.toast.uploadSuccessDescription'),
      });
      // Reset form and files for next upload
      setSongFile(null);
      setCoverPhotoFile(null);
      setFormData({
        title: '',
        duration: 0,
        genreId: '',
        isExplicit: false,
        collaborators: [],
        lyrics: '',
        releaseDate: '',
      });
    } catch (error) {
      console.error("Upload error:", error);
      const errorMessage = error instanceof ApiError ? error.message : t('uploadPage.toast.unexpectedUploadErrorDescription');
      toast({
        title: t('uploadPage.toast.uploadFailedTitle'),
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0); // Reset progress on completion or error
    }
  }, [songFile, coverPhotoFile, formData, toast]);

  const handleAlbumSubmit = useCallback(async () => {
    if (!albumInProgress && !albumCoverPhotoFile) {
      toast({
        title: t('uploadPage.toast.missingCoverPhotoTitle'),
        description: t('uploadPage.toast.missingCoverPhotoAlbumDescription'),
        variant: "destructive",
      });
      return;
    }

    if (!albumFormData.title || !albumFormData.releaseDate || !albumFormData.genreId) {
      toast({
        title: t('uploadPage.toast.missingRequiredFieldsTitle'),
        description: t('uploadPage.toast.missingRequiredFieldsDescription'),
        variant: "destructive",
      });
      return;
    }

    const existing = albumFormData.existingSongIds.length;
    if (!albumInProgress && newSongFiles.length + existing > MAX_ALBUM_SONGS) {
      noticeIgnoredSongs({ songs: [], notAudio: [], tooHeavy: [], sameTitle: [], overLimit: newSongFiles.length + existing - MAX_ALBUM_SONGS });
      return;
    }

    const total = albumInProgress?.total ?? newSongFiles.length;
    const showProgress = (done: number, part: number) =>
      setAlbumProgress({
        current: Math.min(done + 1, Math.max(total, 1)),
        total,
        percent: Math.min(100, Math.round(((done + part) / Math.max(total, 1)) * 100)),
      });

    setIsUploading(true);
    let album = albumInProgress;
    let files = newSongFiles;
    let error: unknown;

    // 1. L'album, avec sa pochette et sa première chanson.
    if (!album) {
      const [first, ...others] = files;
      const form = new FormData();
      form.append('title', albumFormData.title);
      form.append('releaseDate', albumFormData.releaseDate);
      form.append('explicit', albumFormData.explicit.toString());
      form.append('genreId', albumFormData.genreId);
      if (albumFormData.caption) form.append('caption', albumFormData.caption);
      if (existing > 0) form.append('existingSongIds', albumFormData.existingSongIds.join(','));
      if (files.length + existing > 0) form.append('songCount', String(files.length + existing));
      form.append('newSongs', songsMetadata(first ? [first] : [], albumFormData.explicit));
      form.append('coverPhoto', albumCoverPhotoFile);
      if (first) form.append('songFiles', first);

      showProgress(0, 0);
      try {
        const response = await api.uploadAlbum(form, (part) => showProgress(0, part));
        album = { id: response.data.album._id, done: first ? 1 : 0, total };
      } catch (e) {
        const lost = e instanceof ApiError && e.status === 0 ? await api.findJustCreatedAlbum(albumFormData.title) : null;
        if (lost) album = { id: lost, done: first ? 1 : 0, total };
        else error = e;
      }
      if (album) files = others;
    }

    // 2. Les autres chansons, une par une.
    if (album) {
      const { id, done } = album;
      const result = await sendSongs(files, {
        send: (file, onPart) => api.addAlbumSong(id, file, albumFormData.explicit, onPart),
        onProgress: (sent, part) => showProgress(done + sent, part),
      });
      error = result.error;
      album = { id, total, done: done + files.length - result.remaining.length };
      files = result.remaining;
    }

    setIsUploading(false);
    setAlbumProgress(null);

    if (album && files.length === 0) {
      setAlbumInProgress(null);
      setUploadComplete(true);
      toast({
        title: t('uploadPage.toast.albumCreatedSuccessTitle'),
        description: t('uploadPage.toast.albumSongsReceived', { count: total + existing }),
      });
      setAlbumCoverPhotoFile(null);
      setNewSongFiles([]);
      setAlbumFormData({
        title: '',
        releaseDate: '',
        explicit: false,
        genreId: '',
        caption: '',
        existingSongIds: [],
        newSongs: [],
      });
      return;
    }

    console.error("Album upload error:", error);
    const reason = error instanceof ApiError ? error.message : t('uploadPage.toast.unexpectedAlbumErrorDescription');
    if (album) {
      setAlbumInProgress(album);
      setNewSongFiles(files);
    }
    toast({
      title: album ? t('uploadPage.toast.albumInterruptedTitle') : t('uploadPage.toast.albumCreationFailedTitle'),
      description: album
        ? `${t('uploadPage.toast.albumInterruptedDescription', { done: album.done, total: album.total })} ${reason}`
        : reason,
      variant: "destructive",
    });
  }, [albumCoverPhotoFile, albumFormData, newSongFiles, albumInProgress, noticeIgnoredSongs, toast, t]);

  const handleContentFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      if (!file.type.startsWith('audio/')) {
        toast({
          title: t('uploadPage.toast.invalidFileTypeTitle'),
          description: t('uploadPage.toast.invalidAudioFileDescription'),
          variant: "destructive",
        });
        return;
      }
      setContentAudioFile(file);
    }
  }, [toast, t]);

  const handleContentCoverPhotoChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      if (!file.type.startsWith('image/')) {
        toast({
          title: t('uploadPage.toast.invalidFileTypeTitle'),
          description: t('uploadPage.toast.invalidImageFileDescription'),
          variant: "destructive",
        });
        return;
      }
      setContentCoverPhotoFile(file);
    }
  }, [toast, t]);

  const handleContentSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    if (!contentAudioFile) {
      toast({
        title: t('uploadPage.toast.missingAudioFileTitle'),
        description: t('uploadPage.toast.missingAudioFileDescription'),
        variant: "destructive",
      });
      return;
    }
    if (!contentCoverPhotoFile) {
      toast({
        title: t('uploadPage.toast.missingCoverPhotoTitle'),
        description: t('uploadPage.toast.missingCoverPhotoSongDescription'),
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    const formDataToSend = new FormData();
    formDataToSend.append('title', contentFormData.title);
    if (contentFormData.description) formDataToSend.append('description', contentFormData.description);
    formDataToSend.append('audioFile', contentAudioFile);
    formDataToSend.append('coverPhoto', contentCoverPhotoFile);

    try {
      if (uploadType === 'podcast') {
        await api.uploadPodcastEpisode(formDataToSend);
      } else {
        await api.uploadSketch(formDataToSend);
      }
      toast({
        title: t('uploadPage.toast.uploadSuccessTitle'),
        description: t('uploadPage.toast.uploadSuccessDescription'),
      });
      setContentAudioFile(null);
      setContentCoverPhotoFile(null);
      setContentFormData({ title: '', description: '' });
    } catch (error) {
      console.error("Content upload error:", error);
      const notReady = error instanceof ApiError && (error.status === 404 || error.status === 501);
      toast({
        title: notReady ? t('uploadPage.toast.featureNotReadyTitle') : t('uploadPage.toast.uploadFailedTitle'),
        description: notReady
          ? t('uploadPage.toast.featureNotReadyDescription')
          : (error instanceof ApiError ? error.message : t('uploadPage.toast.unexpectedUploadErrorDescription')),
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  }, [contentAudioFile, contentCoverPhotoFile, contentFormData, uploadType, toast, t]);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="flex-1 flex flex-col">
          <header className="h-16 flex items-center border-b border-border bg-card px-6">
            <SidebarTrigger className="mr-4" />
            <h2 className="text-lg font-semibold text-foreground">{t('uploadPage.header.title')}</h2>
          </header>

          <main className="flex-1 overflow-auto">
            <div className="min-h-screen p-3 sm:p-6 space-y-4 sm:space-y-6 bg-background">

              {/* Upload Type Selection */}
              <Card className="bg-card border-border shadow-card animate-fade-in p-6">
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="text-xl font-bold text-foreground">{t('uploadPage.uploadType.title')}</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    {t('uploadPage.uploadType.description')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Button
                      variant={uploadType === 'single' ? 'default' : 'outline'}
                      className={`h-20 flex flex-col items-center justify-center gap-2 ${
                        uploadType === 'single' ? 'bg-primary text-primary-foreground' : ''
                      }`}
                      onClick={() => setUploadType('single')}
                    >
                      <Music className="h-6 w-6" />
                      <span className="font-medium">{t('uploadPage.uploadType.singleLabel')}</span>
                      <span className="text-xs opacity-80">{t('uploadPage.uploadType.singleHint')}</span>
                    </Button>
                    <Button
                      variant={uploadType === 'album' ? 'default' : 'outline'}
                      className={`h-20 flex flex-col items-center justify-center gap-2 ${
                        uploadType === 'album' ? 'bg-primary text-primary-foreground' : ''
                      }`}
                      onClick={() => setUploadType('album')}
                    >
                      <Disc className="h-6 w-6" />
                      <span className="font-medium">{t('uploadPage.uploadType.albumLabel')}</span>
                      <span className="text-xs opacity-80">{t('uploadPage.uploadType.albumHint')}</span>
                    </Button>
                    <Button
                      variant={uploadType === 'podcast' ? 'default' : 'outline'}
                      className={`h-20 flex flex-col items-center justify-center gap-2 ${
                        uploadType === 'podcast' ? 'bg-primary text-primary-foreground' : ''
                      }`}
                      onClick={() => setUploadType('podcast')}
                    >
                      <Podcast className="h-6 w-6" />
                      <span className="font-medium">{t('uploadPage.uploadType.podcastLabel')}</span>
                      <span className="text-xs opacity-80">{t('uploadPage.uploadType.podcastHint')}</span>
                    </Button>
                    <Button
                      variant={uploadType === 'sketch' ? 'default' : 'outline'}
                      className={`h-20 flex flex-col items-center justify-center gap-2 ${
                        uploadType === 'sketch' ? 'bg-primary text-primary-foreground' : ''
                      }`}
                      onClick={() => setUploadType('sketch')}
                    >
                      <Mic2 className="h-6 w-6" />
                      <span className="font-medium">{t('uploadPage.uploadType.sketchLabel')}</span>
                      <span className="text-xs opacity-80">{t('uploadPage.uploadType.sketchHint')}</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Single Upload Form */}
              {uploadType === 'single' && (
                <>
                  {/* Audio File Upload Area */}
                  <Card className="bg-card border-border shadow-card animate-fade-in p-6">
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="text-xl font-bold text-foreground">{t('uploadPage.audioFile.title')}</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    {t('uploadPage.audioFile.description')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-0">
                  <div
                    className="border-2 border-dashed border-border rounded-lg p-10 text-center cursor-pointer hover:bg-accent/10 transition-colors"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('song-file-input')?.click()}
                  >
                    {songFile ? (
                      <div className="flex flex-col items-center">
                        <FileText className="h-12 w-12 text-primary mb-3" />
                        <p className="text-foreground font-medium">{songFile.name}</p>
                        <p className="text-muted-foreground text-sm">{(songFile.size / 1024 / 1024).toFixed(2)} MB</p>
                        {isUploading && (
                          <div className="w-full mt-4">
                            <Progress value={uploadProgress} className="w-full" />
                            <p className="text-sm text-muted-foreground mt-2">{t('uploadPage.audioFile.uploadingProgress', { progress: uploadProgress })}</p>
                          </div>
                        )}
                        {uploadComplete && (
                          <p className="text-primary text-sm mt-2 flex items-center gap-1">
                            <CheckCircle className="h-4 w-4" /> {t('uploadPage.audioFile.uploadComplete')}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <UploadCloud className="h-12 w-12 text-muted-foreground mb-3" />
                        <p className="text-foreground font-medium">{t('uploadPage.audioFile.dropzoneText')}</p>
                        <p className="text-muted-foreground text-sm mt-1">{t('uploadPage.audioFile.acceptedFormats')}</p>
                      </div>
                    )}
                    <input 
                      id="song-file-input"
                      type="file" 
                      accept=".mp3,.wav,.flac" 
                      className="hidden" 
                      onChange={handleSongFileChange}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Cover Photo Upload Area */}
              <Card className="bg-card border-border shadow-card animate-fade-in p-6">
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="text-xl font-bold text-foreground">{t('uploadPage.coverPhoto.title')}</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    {t('uploadPage.coverPhoto.description')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-0">
                  <div
                    className="border-2 border-dashed border-border rounded-lg p-10 text-center cursor-pointer hover:bg-accent/10 transition-colors"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('cover-photo-input')?.click()}
                  >
                    {coverPhotoFile ? (
                      <div className="flex flex-col items-center">
                        <img src={URL.createObjectURL(coverPhotoFile)} alt={t('uploadPage.coverPhoto.previewAlt')} className="h-24 w-24 object-cover rounded-md mb-3" />
                        <p className="text-foreground font-medium">{coverPhotoFile.name}</p>
                        <p className="text-muted-foreground text-sm">{(coverPhotoFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <UploadCloud className="h-12 w-12 text-muted-foreground mb-3" />
                        <p className="text-foreground font-medium">{t('uploadPage.coverPhoto.dropzoneText')}</p>
                        <p className="text-muted-foreground text-sm mt-1">{t('uploadPage.coverPhoto.acceptedFormats')}</p>
                      </div>
                    )}
                    <input 
                      id="cover-photo-input"
                      type="file" 
                      accept=".jpeg,.jpg,.png,.webp" 
                      className="hidden" 
                      onChange={handleCoverPhotoChange}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Metadata Form */}
              <Card className="bg-card border-border shadow-card animate-fade-in p-6">
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="text-xl font-bold text-foreground">{t('uploadPage.songDetails.title')}</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    {t('uploadPage.songDetails.description')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-0">
                  <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">{t('uploadPage.songDetails.titleLabel')}</Label>
                      <Input id="title" name="title" value={formData.title} onChange={handleFormChange} placeholder={t('uploadPage.songDetails.titlePlaceholder')} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="duration">{t('uploadPage.songDetails.durationLabel')}</Label>
                      <Input id="duration" name="duration" type="number" value={formData.duration === 0 ? '' : formData.duration} onChange={handleFormChange} placeholder={t('uploadPage.songDetails.durationPlaceholder')} required min="1" max="3600" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="releaseDate">{t('uploadPage.songDetails.releaseDateLabel')}</Label>
                      <Input
                        id="releaseDate"
                        name="releaseDate"
                        type="date"
                        className="w-full cursor-pointer"
                        value={formData.releaseDate}
                        onClick={openDatePicker}
                        onFocus={openDatePicker}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="albumId">{t('uploadPage.songDetails.albumLabel')}</Label>
                      <Select name="albumId" value={formData.albumId || ''} onValueChange={(value) => handleSelectChange('albumId', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder={t('uploadPage.songDetails.albumPlaceholder')} />
                        </SelectTrigger>
                        <SelectContent>
                          {albums.map((album) => (
                            <SelectItem key={album._id} value={album._id}>{album.title}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="genreId">{t('uploadPage.songDetails.genreLabel')}</Label>
                      <Popover open={genreOpen} onOpenChange={setGenreOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={genreOpen}
                            className="w-full justify-between"
                            disabled={isLoadingData}
                          >
                            {formData.genreId
                              ? genres.find((genre) => getGenreId(genre) === formData.genreId)?.name
                              : t('uploadPage.genrePicker.placeholder')}
                            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                          <Command>
                            <CommandInput placeholder={t('uploadPage.genrePicker.searchPlaceholder')} />
                            <CommandList>
                              <CommandEmpty>{t('uploadPage.genrePicker.empty')}</CommandEmpty>
                              <CommandGroup>
                                {genres.map((genre) => (
                                  <CommandItem
                                    key={getGenreId(genre)}
                                    value={genre.name}
                                    onSelect={() => {
                                      setFormData(prev => ({ ...prev, genreId: getGenreId(genre) }));
                                      setGenreOpen(false);
                                    }}
                                  >
                                    {genre.name}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="collaborators">{t('uploadPage.songDetails.collaboratorsLabel')}</Label>
                      <Popover open={collaboratorsOpen} onOpenChange={setCollaboratorsOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={collaboratorsOpen}
                            className="w-full justify-between"
                            disabled={isLoadingData}
                          >
                            {formData.collaborators.length > 0
                              ? t('uploadPage.songDetails.collaboratorsSelected', { count: formData.collaborators.length })
                              : t('uploadPage.songDetails.collaboratorsPlaceholder')}
                            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                          <Command>
                            <CommandInput placeholder={t('uploadPage.songDetails.collaboratorsSearchPlaceholder')} />
                            <CommandList>
                              <CommandEmpty>{t('uploadPage.songDetails.collaboratorsEmpty')}</CommandEmpty>
                              <CommandGroup>
                                {artists
                                  .filter((artist) => artist._id !== user?.id) // Filter out current user
                                  .map((artist) => {
                                    const isSelected = formData.collaborators.includes(artist._id);
                                    return (
                                      <CommandItem
                                        key={artist._id}
                                        value={`${artist.stageName} ${artist.bio}`}
                                        onSelect={() => {
                                          setFormData(prev => ({
                                            ...prev,
                                            collaborators: isSelected
                                              ? prev.collaborators.filter(id => id !== artist._id)
                                              : [...prev.collaborators, artist._id]
                                          }));
                                        }}
                                      >
                                        <div className="flex items-center justify-between w-full">
                                          <div>
                                            <div className="font-medium">{artist.stageName}</div>
                                            <div className="text-sm text-muted-foreground">{artist.bio}</div>
                                          </div>
                                          {isSelected && <CheckCircle className="h-4 w-4 text-primary" />}
                                        </div>
                                      </CommandItem>
                                    );
                                  })}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      {formData.collaborators.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {formData.collaborators.map((collaboratorId) => {
                            const artist = artists.find(a => a._id === collaboratorId);
                            return artist ? (
                              <div key={collaboratorId} className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-md text-sm">
                                {artist.fullName}
                                <X 
                                  className="h-3 w-3 cursor-pointer hover:text-destructive" 
                                  onClick={() => {
                                    setFormData(prev => ({
                                      ...prev,
                                      collaborators: prev.collaborators.filter(id => id !== collaboratorId)
                                    }));
                                  }}
                                />
                              </div>
                            ) : null;
                          })}
                        </div>
                      )}
                    </div>
                    <div className="space-y-2 flex items-center gap-2">
                      <Input 
                        id="isExplicit" 
                        name="isExplicit" 
                        type="checkbox" 
                        checked={formData.isExplicit}
                        onChange={(e) => handleSelectChange('isExplicit', e.target.checked)}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="isExplicit">{t('uploadPage.songDetails.explicitLabel')}</Label>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="lyrics">{t('uploadPage.songDetails.lyricsLabel')}</Label>
                      <Textarea
                        id="lyrics"
                        name="lyrics"
                        value={formData.lyrics || ''}
                        onChange={handleFormChange}
                        placeholder={t('uploadPage.songDetails.lyricsPlaceholder')}
                        rows={6}
                        maxLength={10000}
                      />
                    </div>
                    <div className="md:col-span-2 flex justify-end">
                      <Button type="submit" disabled={!songFile || !coverPhotoFile || isUploading} className="bg-primary hover:bg-primary-dark text-primary-foreground flex items-center gap-2">
                        {isUploading ? t('uploadPage.songDetails.uploading') : t('uploadPage.songDetails.publishButton')}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
                </>
              )}

              {/* Album Upload Form */}
              {uploadType === 'album' && (
                <>
                  {/* Album Cover Photo Upload */}
                  <Card className="bg-card border-border shadow-card animate-fade-in p-6">
                    <CardHeader className="px-0 pt-0">
                      <CardTitle className="text-xl font-bold text-foreground">{t('uploadPage.albumCoverPhoto.title')}</CardTitle>
                      <CardDescription className="text-muted-foreground">
                        {t('uploadPage.albumCoverPhoto.description')}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="px-0">
                      <div
                        className="border-2 border-dashed border-border rounded-lg p-10 text-center cursor-pointer hover:bg-accent/10 transition-colors"
                        onClick={() => document.getElementById('album-cover-input')?.click()}
                      >
                        {albumCoverPhotoFile ? (
                          <div className="flex flex-col items-center">
                            <img src={URL.createObjectURL(albumCoverPhotoFile)} alt={t('uploadPage.albumCoverPhoto.previewAlt')} className="h-24 w-24 object-cover rounded-md mb-3" />
                            <p className="text-foreground font-medium">{albumCoverPhotoFile.name}</p>
                            <p className="text-muted-foreground text-sm">{(albumCoverPhotoFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center">
                            <UploadCloud className="h-12 w-12 text-muted-foreground mb-3" />
                            <p className="text-foreground font-medium">{t('uploadPage.albumCoverPhoto.dropzoneText')}</p>
                            <p className="text-muted-foreground text-sm mt-1">{t('uploadPage.albumCoverPhoto.acceptedFormats')}</p>
                          </div>
                        )}
                        <input
                          id="album-cover-input"
                          type="file"
                          accept=".jpeg,.jpg,.png,.webp"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              const file = e.target.files[0];
                              if (!file.type.startsWith('image/')) {
                                toast({
                                  title: t('uploadPage.toast.invalidFileTypeTitle'),
                                  description: t('uploadPage.toast.invalidImageFileDescription'),
                                  variant: "destructive",
                                });
                                return;
                              }
                              setAlbumCoverPhotoFile(file);
                            }
                          }}
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Album Details Form */}
                  <Card className="bg-card border-border shadow-card animate-fade-in p-6">
                    <CardHeader className="px-0 pt-0">
                      <CardTitle className="text-xl font-bold text-foreground">{t('uploadPage.albumDetails.title')}</CardTitle>
                      <CardDescription className="text-muted-foreground">
                        {t('uploadPage.albumDetails.description')}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="px-0">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="album-title">{t('uploadPage.albumDetails.titleLabel')}</Label>
                          <Input
                            id="album-title"
                            value={albumFormData.title}
                            onChange={(e) => setAlbumFormData(prev => ({ ...prev, title: e.target.value }))}
                            placeholder={t('uploadPage.albumDetails.titlePlaceholder')}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="release-date">{t('uploadPage.albumDetails.releaseDateLabel')}</Label>
                          <Input
                            id="release-date"
                            type="date"
                            className="w-full cursor-pointer"
                            value={albumFormData.releaseDate}
                            onClick={openDatePicker}
                            onFocus={openDatePicker}
                            onChange={(e) => setAlbumFormData(prev => ({ ...prev, releaseDate: e.target.value }))}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="album-genre">{t('uploadPage.albumDetails.genreLabel')}</Label>
                          <Popover open={genreOpen} onOpenChange={setGenreOpen}>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={genreOpen}
                                className="w-full justify-between"
                                disabled={isLoadingData}
                              >
                                {albumFormData.genreId
                                  ? genres.find((genre) => getGenreId(genre) === albumFormData.genreId)?.name
                                  : t('uploadPage.genrePicker.placeholder')}
                                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-full p-0">
                              <Command>
                                <CommandInput placeholder={t('uploadPage.genrePicker.searchPlaceholder')} />
                                <CommandList>
                                  <CommandEmpty>{t('uploadPage.genrePicker.empty')}</CommandEmpty>
                                  <CommandGroup>
                                    {genres.map((genre) => (
                                      <CommandItem
                                        key={getGenreId(genre)}
                                        value={genre.name}
                                        onSelect={() => {
                                          setAlbumFormData(prev => ({ ...prev, genreId: getGenreId(genre) }));
                                          setGenreOpen(false);
                                        }}
                                      >
                                        {genre.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </div>
                        <div className="space-y-2 flex items-center gap-2">
                          <Input
                            id="album-explicit"
                            type="checkbox"
                            checked={albumFormData.explicit}
                            onChange={(e) => setAlbumFormData(prev => ({ ...prev, explicit: e.target.checked }))}
                            className="h-4 w-4"
                          />
                          <Label htmlFor="album-explicit">{t('uploadPage.albumDetails.explicitLabel')}</Label>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="album-caption">{t('uploadPage.albumDetails.captionLabel')}</Label>
                          <Textarea
                            id="album-caption"
                            value={albumFormData.caption || ''}
                            onChange={(e) => setAlbumFormData(prev => ({ ...prev, caption: e.target.value }))}
                            placeholder={t('uploadPage.albumDetails.captionPlaceholder')}
                            rows={3}
                            maxLength={500}
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="existing-songs">{t('uploadPage.albumDetails.existingSongsLabel')}</Label>
                          <Popover open={existingSongsOpen} onOpenChange={setExistingSongsOpen}>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={existingSongsOpen}
                                className="w-full justify-between"
                                disabled={isLoadingData || uploadedSongs.length === 0}
                              >
                                {albumFormData.existingSongIds.length > 0
                                  ? t('uploadPage.albumDetails.existingSongsSelected', { count: albumFormData.existingSongIds.length })
                                  : uploadedSongs.length === 0
                                    ? t('uploadPage.albumDetails.existingSongsNoneAvailable')
                                    : t('uploadPage.albumDetails.existingSongsPlaceholder')}
                                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-full p-0">
                              <Command>
                                <CommandInput placeholder={t('uploadPage.albumDetails.existingSongsSearchPlaceholder')} />
                                <CommandList>
                                  <CommandEmpty>{t('uploadPage.albumDetails.existingSongsEmpty')}</CommandEmpty>
                                  <CommandGroup>
                                    {uploadedSongs.map((song) => {
                                      const isSelected = albumFormData.existingSongIds.includes(song._id);
                                      return (
                                        <CommandItem
                                          key={song._id}
                                          value={`${song.title} ${song.genre.name}`}
                                          onSelect={() => {
                                            setAlbumFormData(prev => ({
                                              ...prev,
                                              existingSongIds: isSelected
                                                ? prev.existingSongIds.filter(id => id !== song._id)
                                                : [...prev.existingSongIds, song._id]
                                            }));
                                          }}
                                        >
                                          <div className="flex items-center justify-between w-full">
                                            <div>
                                              <div className="font-medium">{song.title}</div>
                                              <div className="text-sm text-muted-foreground">
                                                {song.genre.name} • {Math.floor(song.duration / 60)}:{(song.duration % 60).toString().padStart(2, '0')}
                                              </div>
                                            </div>
                                            {isSelected && <CheckCircle className="h-4 w-4 text-primary" />}
                                          </div>
                                        </CommandItem>
                                      );
                                    })}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          {albumFormData.existingSongIds.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {albumFormData.existingSongIds.map((songId) => {
                                const song = uploadedSongs.find(s => s._id === songId);
                                return song ? (
                                  <div key={songId} className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-md text-sm">
                                    {song.title}
                                    <X 
                                      className="h-3 w-3 cursor-pointer hover:text-destructive" 
                                      onClick={() => {
                                        setAlbumFormData(prev => ({
                                          ...prev,
                                          existingSongIds: prev.existingSongIds.filter(id => id !== songId)
                                        }));
                                      }}
                                    />
                                  </div>
                                ) : null;
                              })}
                            </div>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {t('uploadPage.albumDetails.existingSongsHint')}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* New Songs Upload */}
                  <Card className="bg-card border-border shadow-card animate-fade-in p-6">
                    <CardHeader className="px-0 pt-0">
                      <CardTitle className="text-xl font-bold text-foreground">{t('uploadPage.newSongs.title')}</CardTitle>
                      <CardDescription className="text-muted-foreground">
                        {t('uploadPage.newSongs.description')}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="px-0">
                      {!albumInProgress && !isUploading && (
                        <div
                          className="border-2 border-dashed border-border rounded-lg p-10 text-center cursor-pointer hover:bg-accent/10 transition-colors"
                          onClick={() => document.getElementById('new-songs-input')?.click()}
                        >
                          <UploadCloud className="h-12 w-12 text-muted-foreground mb-3 mx-auto" />
                          <p className="text-foreground font-medium">{t('uploadPage.newSongs.dropzoneText')}</p>
                          <p className="text-muted-foreground text-sm mt-1">{t('uploadPage.newSongs.acceptedFormats')}</p>
                          <input
                            id="new-songs-input"
                            type="file"
                            accept={AUDIO_ACCEPT}
                            multiple
                            className="hidden"
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              const picked = Array.from(e.target.files ?? []);
                              e.target.value = '';
                              const result = pickSongs(newSongFiles, picked, albumFormData.existingSongIds.length);
                              setNewSongFiles(result.songs);
                              noticeIgnoredSongs(result);
                            }}
                          />
                        </div>
                      )}
                      {newSongFiles.length > 0 && (
                        <div className="mt-4">
                          <p className="text-foreground font-medium">
                            {t('uploadPage.newSongs.filesSelected', { count: newSongFiles.length })}
                            {!albumInProgress && ` / ${MAX_ALBUM_SONGS}`}
                          </p>
                          <ol className="mt-2 divide-y divide-border rounded-md border border-border">
                            {newSongFiles.map((file, index) => (
                              <li key={`${file.name}-${file.size}`} className="flex items-center gap-3 px-3 py-2 text-sm">
                                <span className="w-6 text-right text-muted-foreground">
                                  {(albumInProgress?.done ?? 0) + index + 1}
                                </span>
                                <span className="flex-1 truncate text-foreground">{file.name}</span>
                                <span className="text-xs text-muted-foreground">
                                  {t('uploadPage.newSongs.weight', { size: (file.size / 1048576).toFixed(1) })}
                                </span>
                                {!isUploading && (
                                  <button
                                    type="button"
                                    aria-label={t('uploadPage.newSongs.remove', { name: file.name })}
                                    className="text-muted-foreground hover:text-destructive"
                                    onClick={() => setNewSongFiles((prev) => prev.filter((song) => song !== file))}
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                )}
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Album Submit Button */}
                  {albumProgress && (
                    <div role="status">
                      <Progress value={albumProgress.percent} className="w-full" />
                      <p className="text-sm text-muted-foreground mt-2">
                        {t('uploadPage.albumDetails.sendingSong', albumProgress)}
                      </p>
                    </div>
                  )}
                  <div className="flex justify-end">
                    <Button
                      onClick={handleAlbumSubmit}
                      disabled={(!albumCoverPhotoFile && !albumInProgress) || !albumFormData.title || !albumFormData.releaseDate || !albumFormData.genreId || isUploading}
                      className="bg-primary hover:bg-primary-dark text-primary-foreground flex items-center gap-2"
                    >
                      {isUploading
                        ? t('uploadPage.albumDetails.creating')
                        : albumInProgress
                          ? t('uploadPage.albumDetails.resumeButton')
                          : t('uploadPage.albumDetails.createButton')}
                    </Button>
                  </div>
                </>
              )}

              {/* Podcast / Sketch Upload Form */}
              {(uploadType === 'podcast' || uploadType === 'sketch') && (
                <>
                  <Card className="bg-card border-border shadow-card animate-fade-in p-6">
                    <CardHeader className="px-0 pt-0">
                      <CardTitle className="text-xl font-bold text-foreground">{t('uploadPage.audioFile.title')}</CardTitle>
                      <CardDescription className="text-muted-foreground">
                        {uploadType === 'podcast' ? t('uploadPage.contentDetails.podcastAudioDescription') : t('uploadPage.contentDetails.sketchAudioDescription')}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="px-0">
                      <div
                        className="border-2 border-dashed border-border rounded-lg p-10 text-center cursor-pointer hover:bg-accent/10 transition-colors"
                        onClick={() => document.getElementById('content-audio-input')?.click()}
                      >
                        {contentAudioFile ? (
                          <div className="flex flex-col items-center">
                            <FileText className="h-12 w-12 text-primary mb-3" />
                            <p className="text-foreground font-medium">{contentAudioFile.name}</p>
                            <p className="text-muted-foreground text-sm">{(contentAudioFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center">
                            <UploadCloud className="h-12 w-12 text-muted-foreground mb-3" />
                            <p className="text-foreground font-medium">{t('uploadPage.audioFile.dropzoneText')}</p>
                            <p className="text-muted-foreground text-sm mt-1">{t('uploadPage.audioFile.acceptedFormats')}</p>
                          </div>
                        )}
                        <input
                          id="content-audio-input"
                          type="file"
                          accept=".mp3,.wav,.flac"
                          className="hidden"
                          onChange={handleContentFileChange}
                        />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border shadow-card animate-fade-in p-6">
                    <CardHeader className="px-0 pt-0">
                      <CardTitle className="text-xl font-bold text-foreground">{t('uploadPage.coverPhoto.title')}</CardTitle>
                      <CardDescription className="text-muted-foreground">
                        {t('uploadPage.coverPhoto.description')}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="px-0">
                      <div
                        className="border-2 border-dashed border-border rounded-lg p-10 text-center cursor-pointer hover:bg-accent/10 transition-colors"
                        onClick={() => document.getElementById('content-cover-input')?.click()}
                      >
                        {contentCoverPhotoFile ? (
                          <div className="flex flex-col items-center">
                            <img src={URL.createObjectURL(contentCoverPhotoFile)} alt={t('uploadPage.coverPhoto.previewAlt')} className="h-24 w-24 object-cover rounded-md mb-3" />
                            <p className="text-foreground font-medium">{contentCoverPhotoFile.name}</p>
                            <p className="text-muted-foreground text-sm">{(contentCoverPhotoFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center">
                            <UploadCloud className="h-12 w-12 text-muted-foreground mb-3" />
                            <p className="text-foreground font-medium">{t('uploadPage.coverPhoto.dropzoneText')}</p>
                            <p className="text-muted-foreground text-sm mt-1">{t('uploadPage.coverPhoto.acceptedFormats')}</p>
                          </div>
                        )}
                        <input
                          id="content-cover-input"
                          type="file"
                          accept=".jpeg,.jpg,.png,.webp"
                          className="hidden"
                          onChange={handleContentCoverPhotoChange}
                        />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border shadow-card animate-fade-in p-6">
                    <CardHeader className="px-0 pt-0">
                      <CardTitle className="text-xl font-bold text-foreground">
                        {uploadType === 'podcast' ? t('uploadPage.contentDetails.podcastTitle') : t('uploadPage.contentDetails.sketchTitle')}
                      </CardTitle>
                      <CardDescription className="text-muted-foreground">
                        {uploadType === 'podcast' ? t('uploadPage.contentDetails.podcastDescription') : t('uploadPage.contentDetails.sketchDescription')}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="px-0">
                      <form onSubmit={handleContentSubmit} className="grid grid-cols-1 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="content-title">{t('uploadPage.contentDetails.titleLabel')}</Label>
                          <Input
                            id="content-title"
                            value={contentFormData.title}
                            onChange={(e) => setContentFormData(prev => ({ ...prev, title: e.target.value }))}
                            placeholder={t('uploadPage.contentDetails.titlePlaceholder')}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="content-description">{t('uploadPage.contentDetails.descriptionLabel')}</Label>
                          <Textarea
                            id="content-description"
                            value={contentFormData.description}
                            onChange={(e) => setContentFormData(prev => ({ ...prev, description: e.target.value }))}
                            placeholder={t('uploadPage.contentDetails.descriptionPlaceholder')}
                            rows={4}
                            maxLength={2000}
                          />
                        </div>
                        <div className="flex justify-end">
                          <Button type="submit" disabled={!contentAudioFile || !contentCoverPhotoFile || isUploading} className="bg-primary hover:bg-primary-dark text-primary-foreground flex items-center gap-2">
                            {isUploading ? t('uploadPage.songDetails.uploading') : t('uploadPage.songDetails.publishButton')}
                          </Button>
                        </div>
                      </form>
                    </CardContent>
                  </Card>
                </>
              )}

            </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default Upload;
