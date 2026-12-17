/*==================================================
                MENÚ MÓVIL LENS STUDIO
==================================================*/

(function () {

    const menuButton = document.querySelector(".menu");

    const navbar = document.getElementById("navbar");

    if (!menuButton || !navbar) return;

    const menuIcon = menuButton.querySelector("i");

    /* Accesibilidad: el ícono se comporta como un botón */

    menuButton.setAttribute("role", "button");
    menuButton.setAttribute("tabindex", "0");
    menuButton.setAttribute("aria-label", "Abrir menú");
    menuButton.setAttribute("aria-controls", "navbar");
    menuButton.setAttribute("aria-expanded", "false");

    function setMenu(open) {

        navbar.classList.toggle("active", open);

        menuButton.setAttribute("aria-expanded", open ? "true" : "false");

        menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");

        if (menuIcon) {

            menuIcon.classList.toggle("fa-bars", !open);

            menuIcon.classList.toggle("fa-xmark", open);

        }

    }

    /* Abrir y cerrar */

    menuButton.addEventListener("click", () => {

        setMenu(!navbar.classList.contains("active"));

    });

    menuButton.addEventListener("keydown", (e) => {

        if (e.key === "Enter" || e.key === " ") {

            e.preventDefault();

            setMenu(!navbar.classList.contains("active"));

        }

    });

    /* Cerrar al elegir una opción */

    navbar.querySelectorAll("a").forEach((link) => {

        link.addEventListener("click", () => setMenu(false));

    });

    /* Cerrar al tocar fuera del menú */

    document.addEventListener("click", (e) => {

        if (!navbar.classList.contains("active")) return;

        if (navbar.contains(e.target) || menuButton.contains(e.target)) return;

        setMenu(false);

    });

    /* Cerrar con Escape */

    document.addEventListener("keydown", (e) => {

        if (e.key === "Escape") setMenu(false);

    });

    /* Cerrar si la pantalla pasa a tamaño escritorio */

    window.addEventListener("resize", () => {

        if (window.innerWidth > 992) setMenu(false);

    });

})();


/*==================================================
                GALERÍA LENS STUDIO
==================================================*/

(function () {

    const items = Array.from(document.querySelectorAll(".gallery-item"));

    /* Esta página no tiene galería (por ejemplo, el inicio) */

    if (!items.length) return;

    /* Activa los estilos de aparición progresiva.
       Si el JavaScript no carga, las fotos se ven normales. */

    document.documentElement.classList.add("js-gallery");


    /*================ FOTOS QUE NO EXISTEN ================*/

    /* Si un archivo no está en la carpeta, la tarjeta se oculta
       en lugar de mostrar una imagen rota. Cuando se agregue la
       foto con ese mismo nombre, aparece sola. */

    function markMissing(item) {

        item.classList.add("is-missing");

        item.setAttribute("aria-hidden", "true");

        item.removeAttribute("tabindex");

    }

    items.forEach((item) => {

        const img = item.querySelector("img");

        if (!img) return;

        img.addEventListener("error", () => markMissing(item));

        if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) {

            markMissing(item);

        }

    });

    function visibleItems() {

        return items.filter((item) => !item.classList.contains("is-missing"));

    }


    /*================ APARICIÓN AL HACER SCROLL ================*/

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver((entries) => {

            let order = 0;

            entries.forEach((entry) => {

                if (!entry.isIntersecting) return;

                entry.target.style.transitionDelay = (order++ * 90) + "ms";

                entry.target.classList.add("is-visible");

                observer.unobserve(entry.target);

            });

        }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

        items.forEach((item) => observer.observe(item));

    } else {

        items.forEach((item) => item.classList.add("is-visible"));

    }


    /*================ ACCESIBILIDAD DE LAS TARJETAS ================*/

    items.forEach((item) => {

        const img = item.querySelector("img");

        item.setAttribute("tabindex", "0");

        item.setAttribute("role", "button");

        item.setAttribute("aria-label", "Ver foto ampliada" + (img && img.alt ? ": " + img.alt : ""));

    });


    /*================ VISOR DE FOTOS ================*/

    const lightbox = document.getElementById("lightbox");

    if (!lightbox) return;

    const lightboxImage = lightbox.querySelector(".lightbox-image");

    const closeLightbox = lightbox.querySelector(".close-lightbox");

    const prevImage = lightbox.querySelector(".prev-image");

    const nextImage = lightbox.querySelector(".next-image");

    const currentImage = document.getElementById("current-image");

    const totalImages = document.getElementById("total-images");

    if (!lightboxImage || !closeLightbox || !prevImage || !nextImage || !currentImage || !totalImages) return;

    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Galería de fotos");
    lightbox.setAttribute("aria-hidden", "true");

    closeLightbox.setAttribute("role", "button");
    closeLightbox.setAttribute("tabindex", "0");
    closeLightbox.setAttribute("aria-label", "Cerrar galería");

    prevImage.setAttribute("aria-label", "Foto anterior");
    nextImage.setAttribute("aria-label", "Foto siguiente");

    let list = [];

    let currentIndex = 0;

    let opener = null;

    function imageOf(index) {

        const total = list.length;

        return list[((index % total) + total) % total].querySelector("img");

    }

    /* Descarga por adelantado la foto vecina para que el cambio sea inmediato */

    function preload(index) {

        if (list.length < 2) return;

        const img = imageOf(index);

        const preloaded = new Image();

        preloaded.src = img.currentSrc || img.src;

    }

    function showImage() {

        const img = imageOf(currentIndex);

        lightboxImage.classList.add("is-loading");

        lightboxImage.onload = () => lightboxImage.classList.remove("is-loading");

        lightboxImage.src = img.currentSrc || img.src;

        lightboxImage.alt = img.alt;

        if (lightboxImage.complete) lightboxImage.classList.remove("is-loading");

        currentImage.textContent = currentIndex + 1;

        totalImages.textContent = list.length;

        const single = list.length < 2;

        prevImage.style.display = single ? "none" : "";

        nextImage.style.display = single ? "none" : "";

        preload(currentIndex + 1);

        preload(currentIndex - 1);

    }

    function openGallery(item) {

        list = visibleItems();

        currentIndex = Math.max(0, list.indexOf(item));

        opener = document.activeElement;

        showImage();

        lightbox.classList.add("active");

        lightbox.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        closeLightbox.focus();

    }

    function closeGallery() {

        lightbox.classList.remove("active");

        lightbox.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

        if (opener && typeof opener.focus === "function") opener.focus();

    }

    function goNext() {

        currentIndex = (currentIndex + 1) % list.length;

        showImage();

    }

    function goPrev() {

        currentIndex = (currentIndex - 1 + list.length) % list.length;

        showImage();

    }


    /*================ ABRIR ================*/

    /* El clic se escucha en toda la tarjeta, porque la capa
       con el texto cubre la imagen y recibe el clic primero. */

    items.forEach((item) => {

        item.addEventListener("click", () => openGallery(item));

        item.addEventListener("keydown", (e) => {

            if (e.key === "Enter" || e.key === " ") {

                e.preventDefault();

                openGallery(item);

            }

        });

    });


    /*================ BOTONES ================*/

    nextImage.addEventListener("click", goNext);

    prevImage.addEventListener("click", goPrev);

    closeLightbox.addEventListener("click", closeGallery);

    closeLightbox.addEventListener("keydown", (e) => {

        if (e.key === "Enter" || e.key === " ") {

            e.preventDefault();

            closeGallery();

        }

    });

    lightbox.addEventListener("click", (e) => {

        if (e.target === lightbox) closeGallery();

    });


    /*================ TECLADO ================*/

    document.addEventListener("keydown", (e) => {

        if (!lightbox.classList.contains("active")) return;

        if (e.key === "Escape") closeGallery();

        if (e.key === "ArrowRight" && list.length > 1) goNext();

        if (e.key === "ArrowLeft" && list.length > 1) goPrev();

        /* El foco se queda dentro del visor mientras está abierto */

        if (e.key === "Tab") {

            const focusable = [closeLightbox, prevImage, nextImage].filter(
                (el) => el.style.display !== "none"
            );

            const first = focusable[0];

            const last = focusable[focusable.length - 1];

            if (e.shiftKey && document.activeElement === first) {

                e.preventDefault();

                last.focus();

            } else if (!e.shiftKey && document.activeElement === last) {

                e.preventDefault();

                first.focus();

            } else if (!focusable.includes(document.activeElement)) {

                e.preventDefault();

                first.focus();

            }

        }

    });


    /*================ DESLIZAR EN CELULAR ================*/

    let startX = 0;

    lightbox.addEventListener("touchstart", (e) => {

        startX = e.touches[0].clientX;

    }, { passive: true });

    lightbox.addEventListener("touchend", (e) => {

        if (list.length < 2) return;

        const distance = e.changedTouches[0].clientX - startX;

        if (distance > 60) goPrev();

        if (distance < -60) goNext();

    }, { passive: true });

})();
