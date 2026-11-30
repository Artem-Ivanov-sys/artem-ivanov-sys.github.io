function Adapt() {
    let canvas = document.getElementById("main")
    if (!canvas) return;
    let newWindowWidth = window.innerWidth * .95
    let newWindowHeight = window.innerHeight * .95
    let scaleX = newWindowWidth / 1080, scaleY = newWindowHeight / 720
    canvas.parentNode.style.transform = `scale(${Math.min(scaleX, scaleY)})`
}

// window.addEventListener("resize", () => Adapt())

// Adapt()