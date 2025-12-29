import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController, ToastController } from '@ionic/angular';
import { FirebaseService } from '../../services/firebase.service';

@Component({
  selector: 'app-subcategory-detail',
  templateUrl: './subcategory-detail.page.html',
  styleUrls: ['./subcategory-detail.page.scss'],
})
export class SubcategoryDetailPage implements OnInit {
  churchId: string = '';
  categoryId: string = '';
  subcategoryId: string = '';
  subIndex: number = -1;
  categoryName: string = '';
  subcategory: any = null;
  church: any = null;
  galleryItems: any[] = [];
  files: any[] = [];
  loading = true;
  error = '';

  // Organized file categories
  videoFiles: any[] = [];
  audioFiles: any[] = [];
  documentFiles: any[] = [];
  imageFiles: any[] = [];
  otherFiles: any[] = [];
  forms: any[] = [];
  formSubmitting: { [key: string]: boolean } = {};  // Track form submission state
  formData: { [key: string]: any } = {};  // Store form data by form ID

  constructor(
    private route: ActivatedRoute,
    private navCtrl: NavController,
    private firebaseService: FirebaseService,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    // Get route parameters
    this.churchId = this.route.snapshot.paramMap.get('churchId') || '';
    this.categoryId = this.route.snapshot.paramMap.get('categoryId') || '';
    this.subcategoryId = this.route.snapshot.paramMap.get('subcategoryId') || '';
    
    console.log('📄 Subcategory Detail Page - Church ID:', this.churchId);
    console.log('📄 Subcategory Detail Page - Category ID:', this.categoryId);
    console.log('📄 Subcategory Detail Page - Subcategory ID:', this.subcategoryId);
    
    this.loadSubcategory();
  }

  async loadSubcategory() {
    try {
      this.loading = true;
      console.log('🔄 Loading subcategory details and church data...');
      
      // Load church data and category in parallel
      const [churchData, category] = await Promise.all([
        this.firebaseService.getChurchById(this.churchId),
        this.firebaseService.getCategoryById(this.categoryId)
      ]);
      
      // Set church data
      this.church = churchData;
      console.log('🏛️ Church data:', this.church);
      
      if (category) {
        this.categoryName = category.name;
        
        // Find the specific subcategory
        this.subcategory = category.subcategories?.find((sub: any) => sub.id === this.subcategoryId);
        this.subIndex = Array.isArray(category.subcategories) ? category.subcategories.findIndex((sub: any) => sub.id === this.subcategoryId) : -1;
        
        if (!this.subcategory) {
          throw new Error('Subcategory not found');
        }
        
        console.log('📄 Loaded subcategory:', this.subcategory.name);
        console.log('📄 Subcategory data:', {
          id: this.subcategory.id,
          name: this.subcategory.name,
          description: this.subcategory.description,
          imageUrls: this.subcategory.imageUrls,
          imageUrl: this.subcategory.imageUrl,
          image: this.subcategory.image,
          background: this.subcategory.background,
          allKeys: Object.keys(this.subcategory)
        });
        
        // Log the image URL that will be used
        const imageUrl = this.getSubcategoryImageUrl();
        console.log(`📸 Final image URL to display: ${imageUrl ? '✅ ' + imageUrl : '❌ NO IMAGE'}`);
        
        // Load gallery items and files for this subcategory
        await this.loadSubcategoryContent();
      } else {
        throw new Error('Category not found');
      }
      
    } catch (error) {
      console.error('❌ Error loading subcategory:', error);
      this.error = 'Failed to load subcategory details. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  async loadSubcategoryContent() {
    try {
      console.log('🔄 Loading subcategory content (gallery, files, and forms)...');
      console.log('📍 Current params:', {
        churchId: this.churchId,
        categoryId: this.categoryId,
        subcategoryId: this.subcategoryId,
        subIndex: this.subIndex
      });
      
      // Check if subcategory has materials array in Firestore
      if (this.subcategory?.materials && Array.isArray(this.subcategory.materials)) {
        console.log('✅ Found materials in subcategory object:', this.subcategory.materials.length);
        this.files = this.subcategory.materials.map((material: any, index: number) => ({
          id: material.name || material.url || `material_${Date.now()}_${index}`,
          fileName: material.name || material.url || 'Unnamed Material',
          fileUrl: material.url,
          fileType: material.type || 'unknown',
          fileSize: material.size,
          filePath: material.path,
          uploadedAt: material.uploadedAt || material.addedAt,
          title: material.title || material.name || 'Untitled',
          description: material.description || '',
          source: material.source, // youtube, external, etc.
          thumbnailUrl: material.thumbnailUrl,
          order: material.order || 0,
          isActive: material.isActive !== false,
          origin: 'subcategory'
        }));
        console.log('📄 Loaded materials from subcategory:', this.files);
      } else {
        console.log('⚠️ No materials array found in subcategory, checking legacy files collection...');
        
        // Fallback: Load gallery items, files, and forms in parallel with proper error handling
        const [galleryItems, files, forms] = await Promise.allSettled([
          this.firebaseService.getChurchGallery(this.churchId, this.categoryId, this.subcategoryId),
          this.firebaseService.getSubcategoryFiles(this.churchId, this.categoryId, this.subcategoryId),
          this.firebaseService.getSubcategoryForms(this.churchId, this.categoryId, this.subcategoryId)
        ]);
        
        // Handle files results
        if (files.status === 'fulfilled') {
          this.files = files.value.map((f: any) => ({ ...f, origin: f.origin || 'legacy-files' }));
          console.log('✅ Files loaded:', this.files);
        } else {
          console.warn('❌ Files loading failed:', files.reason);
          this.files = [];
        }
        
        // Handle gallery results
        if (galleryItems.status === 'fulfilled') {
          this.galleryItems = galleryItems.value;
          console.log('✅ Gallery items loaded from service:', this.galleryItems.length, 'items', this.galleryItems);
        } else {
          console.warn('❌ Gallery loading failed:', galleryItems.status, galleryItems.reason);
          this.galleryItems = [];
        }
        
        // Handle forms results
        if (forms.status === 'fulfilled') {
          this.forms = forms.value;
          console.log('✅ Forms loaded from service:', this.forms.length, 'items', this.forms);
        } else {
          console.warn('❌ Forms loading failed:', forms.status, forms.reason);
          this.forms = [];
        }
        
        // Additional fallback: try fetching videos from subcategory materials via index if we still have no files
        if ((!this.files || this.files.length === 0) && this.subIndex >= 0) {
          console.log('🔄 Trying video fallback via getSubcategoryVideosByIndex...');
          try {
            const videos = await this.firebaseService.getSubcategoryVideosByIndex(this.categoryId, this.subIndex);
            if (videos && videos.length > 0) {
              console.log(`✅ Video fallback found ${videos.length} videos`);
              this.files = videos.map((v: any, i: number) => ({
                id: v.name || v.url || `video_${Date.now()}_${i}`,
                fileName: v.name || v.url || 'Untitled Video',
                fileUrl: v.url,
                fileType: v.type || 'video',
                title: v.name || 'Untitled Video',
                description: v.description || '',
                source: v.source,
                uploadedAt: v.addedAt,
                order: i,
                isActive: true,
                origin: 'subcategory-index'
              }));
              console.log('📄 Files populated from video fallback:', this.files);
            } else {
              console.log('ℹ️ No videos found via fallback');
            }
          } catch (videoFallbackError) {
            console.warn('❌ Video fallback failed:', videoFallbackError);
          }
        }
      }
      
      // If materials were found (and we skipped legacy fetch), still load gallery and forms
      if (this.files.length > 0 && (this.galleryItems.length === 0 || this.forms.length === 0)) {
        console.log('🔄 Guard condition met: loading additional gallery/forms (files exist but gallery/forms empty)');
        const [galleryItems, forms] = await Promise.allSettled([
          this.firebaseService.getChurchGallery(this.churchId, this.categoryId, this.subcategoryId),
          this.firebaseService.getSubcategoryForms(this.churchId, this.categoryId, this.subcategoryId)
        ]);
        
        if (galleryItems.status === 'fulfilled') {
          console.log('✅ Additional gallery loaded:', galleryItems.value.length, 'items');
          this.galleryItems = galleryItems.value;
        } else {
          console.warn('❌ Additional gallery failed:', galleryItems.reason);
          this.galleryItems = [];
        }
        
        if (forms.status === 'fulfilled') {
          console.log('✅ Additional forms loaded:', forms.value.length, 'items');
          this.forms = forms.value;
        } else {
          console.warn('❌ Additional forms failed:', forms.reason);
          this.forms = [];
        }

        // If still no forms, try fetching by formId from subcategory
        if (this.forms.length === 0 && this.subcategory?.formId) {
          console.log('🔄 No forms found via query; trying formId from subcategory:', this.subcategory.formId);
          try {
            const formByIdResult = await this.firebaseService.getFormById(this.churchId, this.subcategory.formId);
            if (formByIdResult) {
              this.forms = [formByIdResult];
              console.log('✅ Form loaded by formId:', this.subcategory.formId);
            } else {
              console.log('ℹ️ Form by formId not found:', this.subcategory.formId);
            }
          } catch (formIdError) {
            console.warn('❌ Error fetching form by formId:', formIdError);
          }
        }
        
        // Initialize form data objects for each form
        this.initializeFormData();
      } else if (this.files.length === 0) {
        console.log('ℹ️ Guard condition not met: no files yet (waiting for fallbacks or no materials)');
      }
      
      // Organize files by type
      this.organizeFilesByType();
      
      console.log(`� FINAL COUNTS:`);
      console.log(`📸 Gallery items: ${this.galleryItems.length}`);
      console.log(`📄 Total files: ${this.files.length}`);
      console.log(`🎥 Videos: ${this.videoFiles.length}, 🔊 Audio: ${this.audioFiles.length}, 📄 Documents: ${this.documentFiles.length}, 🖼️ Images: ${this.imageFiles.length}, 📋 Forms: ${this.forms.length}`);      if (this.forms.length === 0) console.log('⚠️ No forms loaded:', this.forms);
      if (this.galleryItems.length === 0) console.log('⚠️ No gallery items loaded:', this.galleryItems);
      // Secondary fallback: if we have files but no videos, try fetching videos via index
      if (this.videoFiles.length === 0 && this.subIndex >= 0) {
        console.log('🔄 No videos classified; trying secondary video fallback via index...');
        try {
          const videos = await this.firebaseService.getSubcategoryVideosByIndex(this.categoryId, this.subIndex);
          if (videos && videos.length > 0) {
            const existingUrls = new Set((this.files || []).map(f => (f.fileUrl || '').toLowerCase()));
            const newFiles = videos
              .filter(v => v.url && !existingUrls.has(v.url.toLowerCase()))
              .map((v: any, i: number) => ({
                id: v.name || v.url || `video_${Date.now()}_${i}`,
                fileName: v.name || v.url || 'Untitled Video',
                fileUrl: v.url,
                fileType: v.type || 'video',
                title: v.name || 'Untitled Video',
                description: v.description || '',
                source: v.source,
                uploadedAt: v.addedAt,
                order: (this.files?.length || 0) + i,
                isActive: true
              }));
            if (newFiles.length > 0) {
              console.log(`✅ Added ${newFiles.length} video files from secondary fallback`);
              this.files = [...this.files, ...newFiles];
              this.organizeFilesByType();
              console.log(`🎥 Videos after fallback: ${this.videoFiles.length}`);
            }
          } else {
            console.log('ℹ️ Secondary fallback did not find videos');
          }
        } catch (secondaryError) {
          console.warn('❌ Secondary video fallback failed:', secondaryError);
        }
      }

      // Tertiary fallback: fetch videos by subcategory ID (handles mismatched indexes)
      if (this.videoFiles.length === 0 && this.subcategoryId) {
        console.log('🔄 No videos after index fallback; trying ID-based video fetch...');
        try {
          const videosById = await this.firebaseService.getSubcategoryVideosById(this.categoryId, this.subcategoryId);
          if (videosById && videosById.length > 0) {
            const existingUrls = new Set((this.files || []).map(f => (f.fileUrl || '').toLowerCase()));
            const newFiles = videosById
              .filter(v => v.url && !existingUrls.has(v.url.toLowerCase()))
              .map((v: any, i: number) => ({
                id: v.name || v.url || `video_${Date.now()}_${i}`,
                fileName: v.name || v.url || 'Untitled Video',
                fileUrl: v.url,
                fileType: v.type || 'video',
                title: v.name || 'Untitled Video',
                description: v.description || '',
                source: v.source,
                uploadedAt: v.addedAt,
                order: (this.files?.length || 0) + i,
                isActive: true,
                origin: 'subcategory-id'
              }));
            if (newFiles.length > 0) {
              console.log(`✅ Added ${newFiles.length} video files from ID-based fallback`);
              this.files = [...this.files, ...newFiles];
              this.organizeFilesByType();
              console.log(`🎥 Videos after ID fallback: ${this.videoFiles.length}`);
            }
          } else {
            console.log('ℹ️ ID-based fallback did not find videos');
          }
        } catch (idFallbackError) {
          console.warn('❌ ID-based video fallback failed:', idFallbackError);
        }
      }

      // Quaternary fallback: pull category-level videos if none found in subcategory
      if (this.videoFiles.length === 0) {
        console.log('🔄 No videos after ID fallback; trying category-level videos...');
        try {
          const categoryVideos = await this.firebaseService.getCategoryVideos(this.categoryId);
          if (categoryVideos && categoryVideos.length > 0) {
            const existingUrls = new Set((this.files || []).map(f => (f.fileUrl || '').toLowerCase()));
            const newFiles = categoryVideos
              .filter(v => v.url && !existingUrls.has(v.url.toLowerCase()))
              .map((v: any, i: number) => ({
                id: v.name || v.url || `cat_video_${Date.now()}_${i}`,
                fileName: v.name || v.url || 'Untitled Video',
                fileUrl: v.url,
                fileType: v.type || 'video',
                title: v.name || 'Untitled Video',
                description: v.description || '',
                source: v.source,
                uploadedAt: v.addedAt,
                order: (this.files?.length || 0) + i,
                isActive: true,
                origin: 'category'
              }));
            if (newFiles.length > 0) {
              console.log(`✅ Added ${newFiles.length} video files from category-level fallback`);
              this.files = [...this.files, ...newFiles];
              this.organizeFilesByType();
              console.log(`🎥 Videos after category-level fallback: ${this.videoFiles.length}`);
            }
          } else {
            console.log('ℹ️ Category-level fallback did not find videos');
          }
        } catch (categoryFallbackError) {
          console.warn('❌ Category-level video fallback failed:', categoryFallbackError);
        }
      }
    } catch (error) {
      console.error('❌ Error loading subcategory content:', error);
      // Don't set error here as we still want to show the subcategory details
    }
  }

  organizeFilesByType() {
    this.videoFiles = [];
    this.audioFiles = [];
    this.documentFiles = [];
    this.imageFiles = [];
    this.otherFiles = [];

    console.log('🔍 Organizing files by type. Total files:', this.files.length);
    this.files.forEach((file, index) => {
      const fileType = (file.fileType || '').toLowerCase();
      const fileName = (file.fileName || '').toLowerCase();
      const fileUrl = (file.fileUrl || '').toLowerCase();
      
      console.log(`📁 File ${index + 1}:`, {
        fileName,
        fileType,
        fileUrl: file.fileUrl,
        isVideo: this.isVideoFile(fileType, fileName, file.fileUrl)
      });
      
      if (this.isVideoFile(fileType, fileName, file.fileUrl)) {
        console.log('✅ Classified as VIDEO');
        this.videoFiles.push(file);
      } else if (this.isAudioFile(fileType, fileName)) {
        console.log('✅ Classified as AUDIO');
        this.audioFiles.push(file);
      } else if (this.isImageFile(fileType, fileName)) {
        console.log('✅ Classified as IMAGE');
        this.imageFiles.push(file);
      } else if (this.isDocumentFile(fileType, fileName)) {
        console.log('✅ Classified as DOCUMENT');
        this.documentFiles.push(file);
      } else {
        console.log('⚠️ Classified as OTHER');
        this.otherFiles.push(file);
      }
    });
  }

  isVideoFile(fileType: string, fileName: string, fileUrl?: string): boolean {
    // Check if it's explicitly marked as video type
    if (fileType && fileType.toLowerCase().includes('video')) {
      return true;
    }
    
    // Check for video file extensions
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.avi', '.mov', '.wmv', '.flv', '.mkv'];
    const lowerFileName = fileName.toLowerCase();
    if (videoExtensions.some(ext => lowerFileName.includes(ext))) {
      return true;
    }
    
    // Check for YouTube or video platform URLs in fileName
    const videoUrlPatterns = ['youtube.com', 'youtu.be', 'vimeo.com', 'dailymotion.com', 'wistia.com'];
    if (videoUrlPatterns.some(pattern => lowerFileName.includes(pattern))) {
      return true;
    }
    
    // Check for YouTube or video platform URLs in fileUrl
    if (fileUrl) {
      const lowerFileUrl = fileUrl.toLowerCase();
      if (videoUrlPatterns.some(pattern => lowerFileUrl.includes(pattern))) {
        return true;
      }
    }
    
    return false;
  }

  isAudioFile(fileType: string, fileName: string): boolean {
    return fileType.includes('audio') || 
           fileName.includes('.mp3') || fileName.includes('.wav') || 
           fileName.includes('.ogg') || fileName.includes('.m4a') || 
           fileName.includes('.aac') || fileName.includes('.flac');
  }

  isImageFile(fileType: string, fileName: string): boolean {
    return fileType.includes('image') || 
           fileName.includes('.jpg') || fileName.includes('.jpeg') || 
           fileName.includes('.png') || fileName.includes('.gif') || 
           fileName.includes('.webp') || fileName.includes('.svg');
  }

  isDocumentFile(fileType: string, fileName: string): boolean {
    return fileType.includes('pdf') || fileType.includes('doc') || 
           fileType.includes('xls') || fileType.includes('ppt') ||
           fileName.includes('.pdf') || fileName.includes('.doc') || 
           fileName.includes('.docx') || fileName.includes('.xls') || 
           fileName.includes('.xlsx') || fileName.includes('.ppt') || 
           fileName.includes('.pptx') || fileName.includes('.txt');
  }

  goBack() {
    this.navCtrl.back();
  }

  // Navigate back to course categories page
  navigateToCategories() {
    console.log('🔙 Navigating back to church detail page');
    this.navCtrl.navigateBack(['/church', this.churchId]);
  }

  // Navigate to category detail page
  navigateToCategory() {
    console.log('🔙 Navigating to category detail with ID:', this.categoryId);
    // Navigate to category subcategories view
    this.navCtrl.navigateForward(['/church', this.churchId, 'card', 'category-subcategories', this.categoryId]);
  }

  // Get subcategory image URL
  getSubcategoryImageUrl(): string {
    if (!this.subcategory) {
      console.warn('⚠️ No subcategory data available');
      return '';
    }
    
    // Check for imageUrls array (Firebase structure - primary)
    if (this.subcategory.imageUrls && Array.isArray(this.subcategory.imageUrls) && this.subcategory.imageUrls.length > 0) {
      console.log('📸 Subcategory image URL (from imageUrls array):', this.subcategory.imageUrls[0]);
      return this.subcategory.imageUrls[0];
    }
    
    // Check for single imageUrl property
    if (this.subcategory.imageUrl) {
      console.log('📸 Subcategory image URL (from imageUrl property):', this.subcategory.imageUrl);
      return this.subcategory.imageUrl;
    }
    
    // Check for image property
    if (this.subcategory.image) {
      console.log('📸 Subcategory image URL (from image property):', this.subcategory.image);
      return this.subcategory.image;
    }
    
    // Check for background property
    if (this.subcategory.background) {
      console.log('📸 Subcategory image URL (from background property):', this.subcategory.background);
      return this.subcategory.background;
    }
    
    console.warn('⚠️ No image URL found for subcategory:', this.subcategory.name);
    return '';
  }

  // Handle image loading errors
  onImageError(event: any, fallbackIcon: string = 'image-outline') {
    const img = event.target;
    const parent = img.parentElement;
    
    // Hide the img and show an icon instead
    img.style.display = 'none';
    
    // Create ion-icon element if it doesn't exist
    if (!parent.querySelector('ion-icon')) {
      const icon = document.createElement('ion-icon');
      icon.name = fallbackIcon;
      icon.style.fontSize = '3rem';
      icon.style.color = 'var(--ion-color-medium)';
      parent.appendChild(icon);
    }
  }

  // Helper methods for church header (replicated from course-categories)
  getChurchBannerUrl(): string {
    if (!this.church) return '';
    
    // Check for banner in church data
    if (this.church.banner) {
      return this.church.banner;
    }
    
    return '';
  }

  getChurchLogoUrl(): string {
    if (!this.church) return '';
    
    // Check for logo in church data
    if (this.church.logo) {
      return this.church.logo;
    }
    
    return '';
  }

  // Helper method to get file icon based on file type
  getFileIcon(file: any): string {
    if (!file.fileType) return 'document-outline';
    
    const fileType = file.fileType.toLowerCase();
    
    if (fileType.includes('pdf')) return 'document-text-outline';
    if (fileType.includes('doc') || fileType.includes('word')) return 'document-outline';
    if (fileType.includes('xls') || fileType.includes('excel')) return 'grid-outline';
    if (fileType.includes('ppt') || fileType.includes('powerpoint')) return 'easel-outline';
    if (fileType.includes('image') || fileType.includes('jpg') || fileType.includes('png')) return 'image-outline';
    if (fileType.includes('video') || fileType.includes('mp4')) return 'videocam-outline';
    if (fileType.includes('audio') || fileType.includes('mp3')) return 'musical-notes-outline';
    if (fileType.includes('zip') || fileType.includes('rar')) return 'archive-outline';
    
    return 'document-outline';
  }

  // Helper method to format file size
  formatFileSize(size: number): string {
    if (!size) return 'Unknown size';
    
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    if (size < 1024 * 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    return `${(size / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  }

  // Extract YouTube video ID from URL
  getYouTubeVideoId(url: string): string | null {
    if (!url) return null;
    
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/watch\?.*v=([^&\n?#]+)/
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    return null;
  }

  // Get YouTube embed URL (returns null if not a YouTube URL or URL is null)
  getYouTubeEmbedUrl(url: string | null): string | null {
    if (!url) return null;
    const videoId = this.getYouTubeVideoId(url);
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return null;
  }

  // Check if URL is a YouTube video
  isYouTubeVideo(url: string): boolean {
    if (!url) return false;
    return url.includes('youtube.com') || url.includes('youtu.be');
  }

  // Open file in new tab/download or embed video
  openFile(file: any) {
    if (file.fileUrl) {
      // For YouTube videos, try to embed them
      if (this.isYouTubeVideo(file.fileUrl)) {
        const embedUrl = this.getYouTubeEmbedUrl(file.fileUrl);
        if (embedUrl) {
          // Open in a modal or iframe (for now, open in new tab but with embed URL)
          window.open(embedUrl, '_blank');
        } else {
          window.open(file.fileUrl, '_blank');
        }
      } else {
        window.open(file.fileUrl, '_blank');
      }
    }
  }

  // Open gallery item in modal or new tab
  openGalleryItem(galleryItem: any) {
    if (galleryItem.imageUrl) {
      window.open(galleryItem.imageUrl, '_blank');
    }
  }

  // Forms are always open - no toggle needed
  isFormExpanded(formId: string): boolean {
    return true;  // Always expanded
  }

  // Initialize form data objects for each form
  initializeFormData() {
    this.forms.forEach((form: any) => {
      if (!this.formData[form.id]) {
        this.formData[form.id] = {};
        console.log(`📋 Initialized formData for form: ${form.id}`);
      }
    });
  }

  // Submit form entry
  async submitFormEntry(form: any) {
    try {
      if (this.formSubmitting[form.id]) return;  // Prevent double submission
      
      this.formSubmitting[form.id] = true;
      console.log('📋 Submitting form entry for:', form.title || form.name);
      
      // Collect form data from template bindings
      const collectedData = this.formData[form.id] || {};
      console.log('Form data:', collectedData);
      
      // Validate required fields
      const requiredFields = form.fields?.filter((f: any) => f.required) || [];
      for (const field of requiredFields) {
        if (!collectedData[field.name] && collectedData[field.name] !== 0) {
          throw new Error(`Required field missing: ${field.label || field.name}`);
        }
      }
      
      // Create form submission object
      const submission = {
        formId: form.id,
        formTitle: form.title || form.name,
        churchId: this.churchId,
        categoryId: this.categoryId,
        subcategoryId: this.subcategoryId,
        categoryName: this.categoryName,
        subcategoryName: this.subcategory?.name,
        submittedAt: new Date().toISOString(),
        submittedBy: this.church?.name || 'Anonymous',
        data: collectedData,
        status: 'submitted'
      };
      
      // Save to Firebase - form submissions collection
      await this.firebaseService.addFormSubmission(submission);
      
      // Show success message
      const toast = await this.toastCtrl.create({
        message: `✅ "${form.title || form.name}" submitted successfully!`,
        duration: 3000,
        position: 'top',
        color: 'success',
        buttons: [
          {
            text: 'Close',
            role: 'cancel',
          }
        ]
      });
      await toast.present();
      
      // Reset form data
      this.formData[form.id] = {};
      console.log('✅ Form submission saved to Firebase');
      
    } catch (error) {
      console.error('❌ Error submitting form:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to submit form';
      const toast = await this.toastCtrl.create({
        message: `❌ ${errorMessage}`,
        duration: 4000,
        position: 'top',
        color: 'danger',
        buttons: [
          {
            text: 'Close',
            role: 'cancel',
          }
        ]
      });
      await toast.present();
    } finally {
      this.formSubmitting[form.id] = false;
    }
  }
}
