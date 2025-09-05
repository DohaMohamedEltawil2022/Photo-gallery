document.addEventListener('DOMContentLoaded', () => {
    // عناصر التحكم في النافذة المنبثقة
    const openBtn = document.getElementById('openGalleryBtn');
    const closeBtn = document.getElementById('closeGalleryBtn');
    const modal = document.getElementById('modalOverlay');

    // عناصر معرض الصور
    const mainImage = document.getElementById('mainImage');
    const thumbnails = document.querySelectorAll('.thumbnails img');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const imageTitle = document.getElementById('imageTitle');
    const imageCounter = document.getElementById('imageCounter');
    const dotIndicators = document.getElementById('dotIndicators');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const filterButtons = document.querySelectorAll('.filter-controls button');

    // عناصر التحكم في التشغيل التلقائي
    const playBtn = document.getElementById('playBtn');
    const pauseBtn = document.getElementById('pauseBtn');

    let currentIndex = 0;
    let slideshowInterval;
    let touchStartX = 0;
    let currentFilter = 'none';

    // وظيفة لإنشاء النقاط الدائرية
    function createDots() {
        dotIndicators.innerHTML = '';
        thumbnails.forEach((_, index) => {
            const dot = document.createElement('span');
            dot.classList.add('dot');
            dot.addEventListener('click', () => {
                updateGallery(index);
                pauseSlideshow();
            });
            dotIndicators.appendChild(dot);
        });
    }

    // وظيفة لتحديث الصورة الرئيسية وتطبيق تأثير التحميل والفلاتر
    function updateMainImage(newSrc, newTitle) {
        // إظهار مؤشر التحميل
        loadingSpinner.style.display = 'block';
        mainImage.style.opacity = '0';
        mainImage.classList.remove('grayscale', 'sepia', 'contrast', 'blur');

        const img = new Image();
        img.src = newSrc;
        img.onload = () => {
            mainImage.src = newSrc;
            imageTitle.textContent = newTitle;
            
            // إخفاء مؤشر التحميل وإظهار الصورة
            loadingSpinner.style.display = 'none';
            mainImage.style.opacity = '1';

            // إعادة تطبيق الفلتر الحالي بعد تحميل الصورة
            if (currentFilter !== 'none') {
                mainImage.classList.add(currentFilter);
            }
        };
    }

    // وظيفة لتحديث المعرض بالكامل
    function updateGallery(index) {
        // إزالة فئة 'active' من كل الصور المصغرة
        thumbnails.forEach(img => img.classList.remove('active'));

        // إضافة فئة 'active' للصورة المصغرة الحالية
        const currentThumbnail = thumbnails[index];
        currentThumbnail.classList.add('active');

        // تحديث الصورة الرئيسية باستخدام التأثير السلس
        updateMainImage(currentThumbnail.src, currentThumbnail.dataset.title);
        
        // تحديث عداد النص
        imageCounter.textContent = `${index + 1} من ${thumbnails.length}`;

        // تحديث النقاط الدائرية
        const dots = document.querySelectorAll('.dot-indicators .dot');
        dots.forEach((dot, dotIndex) => {
            if (dotIndex === index) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
        
        currentIndex = index;
    }

    // التنقل إلى الصورة التالية
    function nextImage() {
        const nextIndex = (currentIndex + 1) % thumbnails.length;
        updateGallery(nextIndex);
    }

    // التنقل إلى الصورة السابقة
    function prevImage() {
        const prevIndex = (currentIndex - 1 + thumbnails.length) % thumbnails.length;
        updateGallery(prevIndex);
    }

    // تشغيل التشغيل التلقائي
    function startSlideshow() {
        if (slideshowInterval) clearInterval(slideshowInterval);
        slideshowInterval = setInterval(nextImage, 3000);
        playBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
    }

    // إيقاف التشغيل التلقائي
    function pauseSlideshow() {
        if (slideshowInterval) clearInterval(slideshowInterval);
        playBtn.style.display = 'inline-block';
        pauseBtn.style.display = 'none';
    }

    // وظيفة لتطبيق الفلتر على الصورة
    function applyFilter(filter) {
        // إزالة كل الفلاتر من الصورة
        mainImage.classList.remove('grayscale', 'sepia', 'contrast', 'blur');
        // إزالة فئة 'active' من كل أزرار الفلاتر
        filterButtons.forEach(btn => btn.classList.remove('active'));

        if (filter !== 'none') {
            mainImage.classList.add(filter);
        }
        
        // إضافة فئة 'active' للزر الحالي
        document.querySelector(`.filter-controls button[data-filter="${filter}"]`).classList.add('active');
        currentFilter = filter;
    }

    // فتح وإغلاق النافذة
    openBtn.addEventListener('click', () => {
        modal.classList.add('visible');
        updateGallery(currentIndex);
    });
    closeBtn.addEventListener('click', () => {
        modal.classList.remove('visible');
        pauseSlideshow();
    });

    // إضافة مستمعات الأحداث للتنقل
    nextBtn.addEventListener('click', nextImage);
    prevBtn.addEventListener('click', prevImage);

    // إضافة مستمعات الأحداث للتشغيل التلقائي
    playBtn.addEventListener('click', startSlideshow);
    pauseBtn.addEventListener('click', pauseSlideshow);

    // إضافة مستمعات الأحداث للصور المصغرة
    thumbnails.forEach((thumbnail, index) => {
        thumbnail.addEventListener('click', () => {
            updateGallery(index);
            pauseSlideshow();
        });
    });

    // إضافة مستمعات الأحداث لأزرار الفلاتر
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            applyFilter(button.dataset.filter);
        });
    });

    // إضافة دعم السحب (Swipe) للتنقل
    mainImage.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
    });

    mainImage.addEventListener('touchend', (e) => {
        const touchEndX = e.changedTouches[0].clientX;
        const deltaX = touchEndX - touchStartX;
        
        if (Math.abs(deltaX) > 50) {
            if (deltaX > 0) {
                prevImage();
            } else {
                nextImage();
            }
            pauseSlideshow();
        }
    });

    // إضافة مستمع حدث (event listener) للوحة المفاتيح
    document.addEventListener('keydown', (event) => {
        if (modal.classList.contains('visible')) {
            if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
                nextImage();
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
                prevImage();
            } else if (event.key === 'Escape') {
                modal.classList.remove('visible');
                pauseSlideshow();
            }
        }
    });

    // إعداد المعرض الأولي عند تحميل الصفحة
    createDots();
    updateGallery(0);
});