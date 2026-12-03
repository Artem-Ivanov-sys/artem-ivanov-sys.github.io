const canvas = document.getElementById("main")
const ctx = canvas.getContext("2d")
const FPS = 20
const frameDuration = 1000 / FPS
let lastFrameTime = 0
const canvasWidth = canvas.width
const canvasHeight = canvas.height
const gridWidth = 8
const WIDTH = canvas.width, HEIGHT = canvas.height
const GAUS_REPETITIONS = 30
const DIFFUSION_K = .01
const brush_rad = 4
let grid = new Array(canvasHeight / gridWidth)
for (let i = 0; i < grid.length; ++i) {
    grid[i] = new Array(canvasWidth / gridWidth).fill(0)
}
let v = Array.from(
    { length: grid.length },
    () => Array.from(
        { length: grid[0].length },
        () => [0, 0]
    )
)
let isDrawing = false;
let grav = new Array(grid.length)
for (let i = 0; i < grid.length; ++i) {
    grav[i] = new Array(grid[0].length).fill([-10, .0])
}

document.addEventListener("keydown", (e) => {

})

document.addEventListener("keyup", (e) => {

})

canvas.addEventListener("mousedown", () => {
    isDrawing = true
})

canvas.addEventListener("mouseup", () => {
    isDrawing = false
})

canvas.addEventListener("mouseleave", () => {
    isDrawing = false
})

function is_validCoord(i, j) {
    return i >= 0 && i < grid.length && j >= 0 && j < grid[0].length
}

let prev_curs = [0, 0]
canvas.addEventListener("mousemove", e => {
    if (isDrawing) {
        let curx = e.offsetY
        let cury = e.offsetX
        let x = Math.floor(curx / gridWidth)
        let y = Math.floor(cury / gridWidth)
        for (let i = -Math.floor(brush_rad / 2); i < Math.floor(brush_rad / 2); ++i) {
            for (let j = -Math.floor(brush_rad / 2); j < Math.floor(brush_rad / 2); ++j) {
                if (is_validCoord(x + i, y + j)) {
                    grid[x + i][y + j] = 255
                }
            }
        }
    }
    prev_curs = [e.offsetY, e.offsetX]
})

function vel_vis() {
    for (let i = 0; i < grid.length; ++i) {
        for (let j = 0; j < grid[0].length; ++j) {
            let c = v[i][j]
            ctx.strokeStyle = "#029affff"
            ctx.lineWidth = 2
            ctx.globalAlpha = .4
            ctx.beginPath()
            ctx.moveTo(j * gridWidth + gridWidth / 2, i * gridWidth + gridWidth / 2)
            ctx.lineTo(j * gridWidth + gridWidth / 2 + c[1] * 5, i * gridWidth + gridWidth / 2 + c[0] * 5)
            // ctx.arc(j*gridWidth+gridWidth/2, i*gridWidth+gridWidth/2, 2, 0, 2*Math.PI)
            ctx.stroke()
            ctx.globalAlpha = 1
        }
    }
} function pres_vis() {
    console.log(p)
    const convert = (x) => 255 * (x) / (1 + x)
    for (let i = 0; i < grid.length; ++i) {
        for (let j = 0; j < grid[0].length; ++j) {
            let c = v[i][j]
            let pressure = p[i][j] > 0 ? convert(p[i][j]) : convert(-p[i][j])
            ctx.fillStyle = p[i][j] > 0 ? `rgb(250, ${250 - pressure}, ${250 - pressure})` : `rgb(${250 - pressure}, ${250 - pressure}, 250)`
            ctx.fillRect(j * gridWidth, i * gridWidth, gridWidth, gridWidth)
        }
    }
}

let grid_copy, p = new Array(grid.length), tmp = new Array(grid.length), grad_p = [0, 0]
let diver_v = new Array(grid.length)
for (let i = 0; i < grid.length; ++i) {
    diver_v[i] = new Array(grid[0].length).fill(0)
    p[i] = new Array(grid[0].length).fill(0)
    tmp[i] = new Array(grid[0].length).fill(0)
}
function update() {
    function set_bound(x) {
        let H = x.length, W = x[0].length
        if (!Array.isArray(x[0][0])) {
            for (let i = 1; i < W - 1; ++i) {
                x[0][i] = x[1][i]
                x[H - 1][i] = x[H - 2][i]
            }
            for (let i = 1; i < H - 1; ++i) {
                x[i][0] = x[i][1]
                x[i][W - 1] = x[i][W - 2]
            }
            x[0][0] = 0.5 * (x[0][1] + x[1][0])
            x[H - 1][0] = 0.5 * (x[H - 1][1] + x[H - 2][0])
            x[H - 1][W - 1] = 0.5 * (x[H - 2][W - 1] + x[H - 1][W - 2])
            x[0][W - 1] = 0.5 * (x[1][W - 1] + x[0][W - 2])
        }
    }
    function set_bound_v(x) {
        let H = x.length, W = x[0].length
        // горизонтальні стіни
        for (let i = 1; i < W - 1; ++i) {
            // горизонтальні швидкості
            x[0][i][1] = -x[1][i][1]
            x[H - 1][i][1] = -x[H - 2][i][1]

            // вертикальні швидкості
            x[0][i][0] = x[1][i][0]
            x[H - 1][i][0] = -x[H - 2][i][0]
        }
        for (let i = 1; i < H - 1; ++i) {
            x[i][0][1] = -x[i][1][1]
            x[i][W - 1][1] = -x[i][W - 2][1]

            x[i][0][0] = -x[i][1][0]
            x[i][W - 1][0] = -x[i][W - 2][0]
        }
        x[0][0] = [0, 0]
        x[H - 1][0] = [0, 0]
        x[H - 1][W - 1] = [0, 0]
        x[0][W - 1] = [0, 0]
        // x[0][0] = [0.5 * (x[0][1][0] + x[1][0][0]), 0.5 * (x[0][1][1] + x[1][0][1])]
        // x[H - 1][0] = [0.5 * (x[H - 1][1][0] + x[H - 2][0][0]), 0.5 * (x[H - 1][1][1] + x[H - 2][0][1])]
        // x[H - 1][W - 1] = [0.5 * (x[H - 2][W - 1][0] + x[H - 1][W - 2][0]), 0.5 * (x[H - 2][W - 1][1] + x[H - 1][W - 2][1])]
        // x[0][W - 1] = [0.5 * (x[1][W - 1][0] + x[0][W - 2][0]), 0.5 * (x[1][W - 1][1] + x[0][W - 2][1])]
    }
    function diffusion_v() {
        // let v_copy = v.map(el => [...el.map(el_ => [...el_])])
        for (let _ = 0; _ < GAUS_REPETITIONS; _++) {
            for (let i = 1; i < grid.length - 1; ++i) {
                for (let j = 1; j < grid[0].length - 1; ++j) {
                    v[i][j] = [(v[i][j][0] + DIFFUSION_K * (v[i - 1][j][0] + v[i + 1][j][0] + v[i][j - 1][0] + v[i][j + 1][0])) / (1 + 4 * DIFFUSION_K),
                    (v[i][j][1] + DIFFUSION_K * (v[i - 1][j][1] + v[i + 1][j][1] + v[i][j - 1][1] + v[i][j + 1][1])) / (1 + 4 * DIFFUSION_K)]
                }
            }
            set_bound_v(v)
        }
    }
    function diffusion_d() {
        // grid_copy = grid.map(el => [...el])
        for (let _ = 0; _ < GAUS_REPETITIONS; _++) {
            for (let i = 1; i < grid.length - 1; ++i) {
                for (let j = 1; j < grid[0].length - 1; ++j) {
                    grid[i][j] = (grid[i][j] + DIFFUSION_K * (grid[i - 1][j] + grid[i + 1][j] + grid[i][j - 1] + grid[i][j + 1])) / (1 + 4 * DIFFUSION_K)
                }
            }
        }
        set_bound(grid)
    }
    function advect_v() {
        let v_copy = v.map(el => [...el.map(el_ => [...el_])])
        for (let i_ = 0; i_ < grid.length; ++i_) {
            for (let j_ = 0; j_ < grid[0].length; ++j_) {
                let pos0 = [i_ * gridWidth + gridWidth / 2, j_ * gridWidth + gridWidth / 2]
                let pos1 = [
                    Math.max(Math.min(pos0[0] - v_copy[i_][j_][0] * frameDuration, grid.length * gridWidth - 3 * gridWidth / 2), 1.5),
                    Math.max(Math.min(pos0[1] - v_copy[i_][j_][1] * frameDuration, grid[0].length * gridWidth - 3 * gridWidth / 2), 1.5)]
                // if (Math.abs(pos1[0] - pos0[0]) < 1 && Math.abs(pos1[1] - pos0[1]) < 1) continue;
                let gx = pos1[0] / gridWidth - .5
                let gy = pos1[1] / gridWidth - .5
                gx = Math.max(0, Math.min(gx, v.length - 1.001))
                gy = Math.max(0, Math.min(gy, v[0].length - 1.001))
                let i = [Math.floor(gx), Math.floor(gy)]
                let j = [gx - i[0], gy - i[1]]
                // if (i[0] + 1 >= grid.length || i[1] + 1 >= grid[1].length || i[0] - 1 < 0 || i[1] - 1 < 0) continue;
                let lerp = (a, b, k) => a + k * (b - a)
                let z1 = lerp(
                    v_copy[i[0]][i[1]][0],
                    v_copy[i[0] + 1][i[1]][0],
                    j[0]
                )
                let z2 = lerp(
                    v_copy[i[0]][i[1] + 1][0],
                    v_copy[i[0] + 1][i[1] + 1][0],
                    j[0]
                )
                let z1_ = lerp(
                    v_copy[i[0]][i[1]][1],
                    v_copy[i[0] + 1][i[1]][1],
                    j[0]
                )
                let z2_ = lerp(
                    v_copy[i[0]][i[1] + 1][1],
                    v_copy[i[0] + 1][i[1] + 1][1],
                    j[0]
                )
                v[i_][j_][0] = lerp(
                    z1,
                    z2, j[1]
                )
                v[i_][j_][1] = lerp(
                    z1_,
                    z2_, j[1]
                )
            }
        }
        set_bound_v(v)
    }
    function advect_d() {
        grid_copy = grid.map(el => [...el])
        for (let i_ = 0; i_ < grid.length; ++i_) {
            for (let j_ = 0; j_ < grid[0].length; ++j_) {
                let pos0 = [i_ * gridWidth + gridWidth / 2, j_ * gridWidth + gridWidth / 2]
                let pos1 = [Math.max(Math.min(pos0[0] - v[i_][j_][0] * frameDuration, grid.length * gridWidth - 3 * gridWidth / 2), 0.5),
                Math.max(Math.min(pos0[1] - v[i_][j_][1] * frameDuration, grid[0].length * gridWidth - 3 * gridWidth / 2), 0.5)]
                // if (Math.abs(pos1[0] - pos0[0]) < 1 && Math.abs(pos1[1] - pos0[1]) < 1) continue;
                let gx = pos1[0] / gridWidth - .5
                let gy = pos1[1] / gridWidth - .5
                gx = Math.max(0, Math.min(gx, v.length - 1.001))
                gy = Math.max(0, Math.min(gy, v[0].length - 1.001))
                let i = [Math.floor(gx), Math.floor(gy)]
                let j = [gx - i[0], gy - i[1]]
                // if (i[0] + 1 >= grid.length || i[1] + 1 >= grid[1].length || i[0] - 1 < 0 || i[1] - 1 < 0) continue;
                let lerp = (a, b, k) => a + k * (b - a)
                let z1 = lerp(grid_copy[i[0]][i[1]], grid_copy[i[0] + 1][i[1]], j[0])
                let z2 = lerp(grid_copy[i[0]][i[1] + 1], grid_copy[i[0] + 1][i[1] + 1], j[0])
                let newd = lerp(z1, z2, j[1])
                grid[i_][j_] = newd
            }
        }
        set_bound(grid)
    }
    function project() {
        // let h = 1 / grid.length

        function average(array_2d) {
            while (array_2d[0] instanceof Array) {
                array_2d = array_2d.reduce((a, b) => a.concat(b))
            }
            return array_2d.reduce((a, b) => a + b) / array_2d.length
        }

        for (let i = 1; i < grid.length - 1; ++i) {
            for (let j = 1; j < grid[0].length - 1; ++j) {
                diver_v[i][j] = -.5 * ((v[i + 1][j][0] - v[i - 1][j][0] + v[i][j + 1][1] - v[i][j - 1][1]))
                //p[i][j] = 0
            }
        }
        set_bound(diver_v, 0)
        set_bound(p, 0)
        for (let _ = 0; _ < GAUS_REPETITIONS; ++_) {
            for (let i = 1; i < grid.length - 1; ++i) {
                for (let j = 1; j < grid[0].length - 1; ++j) {
                    let target = (p[i - 1][j] + p[i + 1][j] + p[i][j - 1] + p[i][j + 1] + diver_v[i][j]) / 4
                    p[i][j] += 1.7 * (target - p[i][j])
                    // p[i][j] = (p[i - 1][j] + p[i + 1][j] + p[i][j - 1] + p[i][j + 1] + diver_v[i][j]) / 4
                }
            }
            set_bound(p, 0)
        }
        let avg = average(p)
        for (let i = 0; i < grid.length; ++i) {
            for (let j = 0; j < grid[0].length; ++j) {
                p[i][j] -= avg
            }
        }
        for (let i = 1; i < grid.length - 1; ++i) {
            for (let j = 1; j < grid[0].length - 1; ++j) {
                grad_p[0] = .5 * (p[i + 1][j] - p[i - 1][j])
                grad_p[1] = .5 * (p[i][j + 1] - p[i][j - 1])
                v[i][j][0] -= grad_p[0]
                v[i][j][1] -= grad_p[1]
            }
        }
        set_bound_v(v)
    }
    function add_source_v() {
        for (let i = 1; i < grid.length - 1; ++i) {
            for (let j = 1; j < grid[0].length - 1; ++j) {
                let density = grid[i][j] / 255
                v[i][j][0] += density * grav[i][j][0] * frameDuration / 1000
                v[i][j][1] += density * grav[i][j][1] * frameDuration / 1000
            }
        }
        for (let i = 10; i < 14; i++) {
            for (let j = 10; j < 14; j++) {
                v[i][j][0] += 10
                v[i][j][1] += 10
            }
        }
        for (let i = 50; i < 53; i++) {
            for (let j = 110; j < 113; j++) {
                v[i][j][0] += 8
                v[i][j][1] -= 10
            }
        }
        set_bound_v(v)
    }
    function add_source_p() {
        let points = [[70, 70], [71, 70], [70, 71],
        [70, 15], [70, 16], [69, 15], [69, 16],
        [75, 105], [76, 105], [75, 106],]
        for (let i of points) {
            grid[i[0]][i[1]] = 255
        }
    }
    add_source_v()
    diffusion_v()
    // project()
    advect_v()
    project()

    add_source_p()
    advect_d()
    diffusion_d()
}

function render() {
    ctx.fillStyle = "#000000"
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    for (let i = 0; i < grid.length; ++i) {
        for (let j = 0; j < grid[0].length; ++j) {
            if (grid[i][j]) {
                ctx.fillStyle = `rgb(${grid[i][j]}, ${grid[i][j]}, ${grid[i][j]})`
                ctx.fillRect(j * gridWidth, i * gridWidth, gridWidth, gridWidth)
            }
        }
    }
    if (document.getElementById("lines").checked) vel_vis()
    if (document.getElementById("pressure").checked) pres_vis()
}

const frame = timestamp => {
    let delta = timestamp - lastFrameTime
    if (delta >= frameDuration) {
        lastFrameTime = timestamp
        if (document.getElementById("run").checked) update()
        render()
    }
    requestAnimationFrame(frame)
}

window.onload = () => {
    requestAnimationFrame(frame)
}