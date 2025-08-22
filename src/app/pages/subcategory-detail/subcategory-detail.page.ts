import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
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

  constructor(
    private route: ActivatedRoute,
    private navCtrl: NavController,
    private firebaseService: FirebaseService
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
        
        if (!this.subcategory) {
          throw new Error('Subcategory not found');
        }
        
        console.log('📄 Loaded subcategory:', this.subcategory.name);
        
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
        subcategoryId: this.subcategoryId
      });
      
      // Load gallery items, files, and forms in parallel with proper error handling
      const [galleryItems, files, forms] = await Promise.allSettled([
        this.firebaseService.getChurchGallery(this.churchId, this.categoryId, this.subcategoryId),
        this.firebaseService.getSubcategoryFiles(this.churchId, this.categoryId, this.subcategoryId),
        this.firebaseService.getSubcategoryForms(this.churchId, this.categoryId, this.subcategoryId)
      ]);
      
      // Handle gallery results
      if (galleryItems.status === 'fulfilled') {
        this.galleryItems = galleryItems.value;
        console.log('✅ Gallery items loaded:', this.galleryItems);
      } else {
        console.warn('❌ Gallery loading failed:', galleryItems.reason);
        this.galleryItems = [];
      }
      
      // Handle files results
      if (files.status === 'fulfilled') {
        this.files = files.value;
        console.log('✅ Files loaded:', this.files);
      } else {
        console.warn('❌ Files loading failed:', files.reason);
        this.files = [];
      }
      
      // Handle forms results
      if (forms.status === 'fulfilled') {
        this.forms = forms.value;
        console.log('✅ Forms loaded:', this.forms);
      } else {
        console.warn('❌ Forms loading failed:', forms.reason);
        this.forms = [];
      }
      
      // Organize files by type
      this.organizeFilesByType();
      
      console.log(`� FINAL COUNTS:`);
      console.log(`📸 Gallery items: ${this.galleryItems.length}`);
      console.log(`📄 Total files: ${this.files.length}`);
      console.log(`🎥 Videos: ${this.videoFiles.length}, 🔊 Audio: ${this.audioFiles.length}, 📄 Documents: ${this.documentFiles.length}, 🖼️ Images: ${this.imageFiles.length}, 📋 Forms: ${this.forms.length}`);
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

    this.files.forEach(file => {
      const fileType = (file.fileType || '').toLowerCase();
      const fileName = (file.fileName || '').toLowerCase();
      
      if (this.isVideoFile(fileType, fileName)) {
        this.videoFiles.push(file);
      } else if (this.isAudioFile(fileType, fileName)) {
        this.audioFiles.push(file);
      } else if (this.isImageFile(fileType, fileName)) {
        this.imageFiles.push(file);
      } else if (this.isDocumentFile(fileType, fileName)) {
        this.documentFiles.push(file);
      } else {
        this.otherFiles.push(file);
      }
    });
  }

  isVideoFile(fileType: string, fileName: string): boolean {
    return fileType.includes('video') || 
           fileName.includes('.mp4') || fileName.includes('.webm') || 
           fileName.includes('.ogg') || fileName.includes('.avi') || 
           fileName.includes('.mov') || fileName.includes('.wmv');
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

  // Get subcategory image URL
  getSubcategoryImageUrl(): string {
    if (!this.subcategory) return '';
    
    // Check multiple possible field names for subcategory images
    const possibleImageFields = ['image', 'background', 'imageUrl', 'picture', 'photo'];
    
    for (const field of possibleImageFields) {
      if (this.subcategory[field]) {
        return this.firebaseService.getFullImageUrl(this.subcategory[field]);
      }
    }
    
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

  // Open file in new tab/download
  openFile(file: any) {
    if (file.fileUrl) {
      window.open(file.fileUrl, '_blank');
    }
  }

  // Open gallery item in modal or new tab
  openGalleryItem(galleryItem: any) {
    if (galleryItem.imageUrl) {
      window.open(galleryItem.imageUrl, '_blank');
    }
  }

  // Open form for submission
  openForm(form: any) {
    // TODO: Implement form modal or navigation to form page
    console.log('📋 Opening form:', form.title || form.name);
    // For now, we can show an alert or navigate to a form component
    // This would be expanded based on your form structure
    if (form.formUrl) {
      window.open(form.formUrl, '_blank');
    }
  }

  // Submit form entry
  async submitFormEntry(form: any, formData: any) {
    try {
      console.log('📋 Submitting form entry for:', form.title || form.name);
      // Call Firebase service to submit form entry
      // This would depend on your form submission structure
      console.log('Form data:', formData);
      // TODO: Implement actual form submission
    } catch (error) {
      console.error('❌ Error submitting form:', error);
    }
  }
}
