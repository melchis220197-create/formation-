
document.addEventListener("DOMContentLoaded", function () {

    // ==================================
    // 1. MENU MOBILE
    // ==================================

    const menuBtn = document.getElementById("menu-toggle");
    const navigation = document.getElementById("navigation");

    if (menuBtn && navigation) {

        menuBtn.addEventListener("click", function () {

            const ouvert = navigation.classList.toggle("active");

            menuBtn.setAttribute("aria-expanded", ouvert);
            menuBtn.textContent = ouvert ? "✕" : "☰";

        });

        navigation.querySelectorAll("a").forEach(lien => {
            lien.addEventListener("click", function () {
                navigation.classList.remove("active");
                menuBtn.textContent = "☰";
                menuBtn.setAttribute("aria-expanded", "false");
            });
        });

    }


    // ==================================
    // 2. ANIMATION AU DÉFILEMENT
    // ==================================

    const elements = document.querySelectorAll(
        ".carte, .titre-section, .apropos-content, .contact-content"
    );

    if ("IntersectionObserver" in window) {

        const observateur = new IntersectionObserver(entrees => {

            entrees.forEach(entree => {

                if (entree.isIntersecting) {
                    entree.target.classList.add("visible");
                    observateur.unobserve(entree.target);
                }

            });

        }, {
            threshold: 0.12
        });

        elements.forEach(element => {
            element.classList.add("apparition");
            observateur.observe(element);
        });

    } else {
        elements.forEach(element => element.classList.add("visible"));
    }


    // ==================================
    // 3. AGRANDISSEMENT DES IMAGES
    // ==================================

    const lightbox = document.getElementById("lightbox");
    const imageGrande = document.getElementById("image-agrandie");

    const fermer = document.getElementById("fermer-lightbox");
    const zoomPlus = document.getElementById("zoom-plus");
    const zoomMoins = document.getElementById("zoom-moins");

    let niveauZoom = 1;

    function appliquerZoom() {
        imageGrande.style.transform = `scale(${niveauZoom})`;
        imageGrande.style.cursor =
            niveauZoom > 1 ? "zoom-out" : "zoom-in";
    }

    function ouvrirImage(image) {

        imageGrande.src = image.src;
        imageGrande.alt = image.alt || "Image agrandie";

        niveauZoom = 1;
        appliquerZoom();

        lightbox.classList.add("active");
        lightbox.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        fermer.focus();

    }

    function fermerImage() {

        lightbox.classList.remove("active");
        lightbox.setAttribute("aria-hidden", "true");

        imageGrande.src = "";

        document.body.style.overflow = "";

        niveauZoom = 1;

    }

    document.querySelectorAll(
        ".galerie img, .carte > img, .hero-image img, .apropos-image img"
    ).forEach(image => {

        image.style.cursor = "zoom-in";

        image.addEventListener("click", () => {
            ouvrirImage(image);
        });

    });

    imageGrande.addEventListener("click", function () {

        niveauZoom = niveauZoom === 1 ? 2 : 1;

        appliquerZoom();

    });

    zoomPlus.addEventListener("click", function () {

        niveauZoom = Math.min(niveauZoom + 0.5, 3);
        appliquerZoom();

    });

    zoomMoins.addEventListener("click", function () {

        niveauZoom = Math.max(niveauZoom - 0.5, 1);
        appliquerZoom();

    });

    fermer.addEventListener("click", fermerImage);

    lightbox.addEventListener("click", function (e) {

        if (e.target === lightbox) {
            fermerImage();
        }

    });

    document.addEventListener("keydown", function (e) {

        if (e.key === "Escape" && lightbox.classList.contains("active")) {
            fermerImage();
        }

    });


    // ==================================
    // 4. RETOUR EN HAUT
    // ==================================

    const retourHaut = document.getElementById("retour-haut");

    window.addEventListener("scroll", function () {

        if (window.scrollY > 400) {
            retourHaut.classList.add("visible");
        } else {
            retourHaut.classList.remove("visible");
        }

    });

    retourHaut.addEventListener("click", function () {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // ==================================
    // 5. SÉLECTION AUTOMATIQUE DU SERVICE
    // ==================================

    const selectService = document.getElementById("service");

    document.querySelectorAll("[data-service]").forEach(bouton => {

        bouton.addEventListener("click", function () {

            const service = this.dataset.service;

            if (selectService) {
                selectService.value = service;
            }

        });

    });


    // ==================================
    // 6. ENVOI DU FORMULAIRE PAR EMAIL
    // ==================================

    const formulaire = document.getElementById("contact-form");

    const boutonEnvoyer = document.getElementById("envoyer");

    const statut = document.getElementById("form-status");

    formulaire.addEventListener("submit", async function (e) {

        e.preventDefault();

        if (!formulaire.checkValidity()) {
            formulaire.reportValidity();
            return;
        }

        // Vérifier le champ anti-spam
        const honeypot = formulaire.querySelector('[name="_honey"]');

        if (honeypot && honeypot.value !== "") {
            statut.textContent = "Demande rejetée.";
            statut.className = "error";
            return;
        }

        const ancienTexte = boutonEnvoyer.textContent;

        boutonEnvoyer.disabled = true;
        boutonEnvoyer.textContent = "Envoi en cours...";

        statut.textContent = "Veuillez patienter, envoi de votre message...";
        statut.className = "loading";

        try {

            const donnees = new FormData(formulaire);

            const reponse = await fetch(formulaire.action, {
                method: "POST",
                body: donnees,
                headers: {
                    "Accept": "application/json"
                }
            });

            const resultat = await reponse.json();

            if (!reponse.ok || resultat.success === false) {
                throw new Error(
                    resultat.message || "Erreur lors de l'envoi."
                );
            }

            statut.textContent =
                "✓ Votre message a été envoyé avec succès ! Merci de contacter MK-DIGIT GRAPH.";

            statut.className = "success";

            formulaire.reset();

        } catch (erreur) {

            console.error("Erreur du formulaire :", erreur);

            statut.textContent =
                "Impossible d'envoyer votre message. Vérifiez votre connexion Internet et réessayez.";

            statut.className = "error";

        } finally {

            boutonEnvoyer.disabled = false;
            boutonEnvoyer.textContent = ancienTexte;

        }

    });


    // ==================================
    // 7. ANNÉE AUTOMATIQUE
    // ==================================

    document.querySelectorAll(".annee").forEach(element => {

        element.textContent = new Date().getFullYear();

    });


    // ==================================
    // 8. ANNÉE ET CONFIRMATION
    // ==================================

    console.log("MK-DIGIT GRAPH est opérationnel.");

});
