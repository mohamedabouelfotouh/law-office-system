const menuBtn = document.getElementById("menuBtn");
const navbar = document.getElementById("navbar");
const overlay = document.getElementById("overlay");

function openMenu() {
    navbar.classList.add("open");
    overlay.classList.add("show");
    document.body.classList.add("no-scroll")
    menuBtn.setAttribute("aria-expanded", "true");
};

function closeMenu() {
    navbar.classList.remove('open');
    overlay.classList.remove('show');
    document.body.classList.remove("no-scroll");
    menuBtn.setAttribute("aria-expanded", "false");
};

menuBtn.addEventListener("click", () => {
    navbar.classList.contains("open") ? closeMenu() : openMenu();
});


// قفل لما تدوس على الخلفية الغامقة
overlay.addEventListener("click", closeMenu);



navbar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", (event) => {
        const href = link.getAttribute("href");
        // بيتاكد ان في رابط ولا لاء
        if (!href || href.startsWith("#")) return;

        // بيواقف الفعل الافتراضي
        event.preventDefault();
        closeMenu();

        // دي بتخلي اللينك يستي شوي اقبل ما يتنقل للصحفة
        setTimeout(() => {
            window.location.href = href;
        }, 400);
    });
});

// قفل بزرار Escape
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
});

// لو الشاشة كبرت (مثلاً قلبت الموبايل landscape) نقفل القايمة
window.addEventListener("resize", () => {
    if (window.innerWidth > 768) closeMenu();
});