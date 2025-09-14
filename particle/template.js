"use strict";

var vertexShaderSource = `#version 300 es
in vec2 a_position;
uniform vec2 u_resolution;
in float a_size;

uniform vec2 u_mouse;   //x y of mouse pos

in float a_lifespan;
out float v_lifespan;

//cant figure out a way to alter a_pos within here, not even sure if thats possible
//but translations from movement stay so im not sure if thats close enough or what you are looking for
void main()
{
    //distance & direction to particle
    vec2 directionToMouse = a_position - u_mouse;
    float distance = length(directionToMouse);
    vec2 normalizedDirection = normalize(directionToMouse);

    //angle of particle relitive to mouse pos
    float angle = atan(normalizedDirection.y, normalizedDirection.x);

    //calc & apply the rotation
    float rotationDistance = 35.0;
    float rotationAngle = rotationDistance / distance;
    angle += rotationAngle;

    //calculate new position
    float newX = u_mouse.x + distance * cos(angle);
    float newY = u_mouse.y + distance * sin(angle);
    vec2 newPosition = vec2(newX, newY);

    vec2 zeroToOne = newPosition / u_resolution;
    vec2 zeroToTwo = zeroToOne * 2.0;
    vec2 clipSpace = zeroToTwo - 1.0;

    gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);

    gl_PointSize = a_size;

    v_lifespan = a_lifespan;
}
`;

var fragmentShaderSource = `#version 300 es
precision highp float;
uniform vec4 u_color;
out vec4 outColor;

in float v_lifespan;
uniform float u_time;

void main()
{
    vec2 coord = gl_PointCoord - 0.5;
    if (length(coord) > 0.5) 
    { 
        discard;
    }

    float currentTime = mod(u_time, v_lifespan);
    float alpha = 1.0 - (currentTime / v_lifespan);

    outColor = vec4(u_color.rgb, u_color.a * alpha);    //have it fade out over lifespan which is cotnrolled by alpha value
}
`;

function main() 
{
    var canvas = document.querySelector("#c");
    var gl = canvas.getContext("webgl2");
    if (!gl) 
    {
        console.error("WebGL 2 not supported");
        return;
    }

    var vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    var fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
    var program = createProgram(gl, vertexShader, fragmentShader);

    if (!program) 
    {
        console.error("Failed to create program");
        return;
    }

    gl.clearColor(0.0, 0.0, 0.0, 1.0);  //black background

    //Setup particle properties
    const particleCount = 1000;
    const particles = new Float32Array(particleCount * 3);
    const lifespans = new Float32Array(particleCount);
    const maxParticleSize = 10;
    for (let i = 0; i < particleCount; i++){
        particles[i * 3 + 0] = Math.random() * canvas.clientWidth;
        particles[i * 3 + 1] = Math.random() * canvas.clientHeight;
        particles[i * 3 + 2] = maxParticleSize;
        lifespans[i] = Math.random() * 9 + 1;
    }

    //Buffers and Attributes
    const particleBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, particleBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, particles, gl.STATIC_DRAW);

    var positionAttributeLocation = gl.getAttribLocation(program, "a_position");
    const sizeAttributeLocation = gl.getAttribLocation(program, "a_size");

    gl.enableVertexAttribArray(positionAttributeLocation);

    // Tell the attribute how to get data out of positionBuffer (ARRAY_BUFFER)
    var size = 2;
    var type = gl.FLOAT;
    var normalize = false;
    var stride = 12; 
    var offset = 0; 

    gl.vertexAttribPointer(positionAttributeLocation, size, type, normalize, stride, offset);


    gl.enableVertexAttribArray(sizeAttributeLocation);

    // Tell the attribute how to get data out of positionBuffer (ARRAY_BUFFER)
    var size = 1;
    var type = gl.FLOAT;
    var normalize = false;
    var stride = 12; 
    var offset = 8; 

    gl.vertexAttribPointer(sizeAttributeLocation, size, type, normalize, stride, offset);

    const lifespanBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, lifespanBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, lifespans, gl.STATIC_DRAW);

    const lifespanAttributeLocation = gl.getAttribLocation(program, "a_lifespan");
    gl.enableVertexAttribArray(lifespanAttributeLocation);
    gl.vertexAttribPointer(lifespanAttributeLocation, 1, gl.FLOAT, false, 0, 0);


    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    

    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const colorLocation = gl.getUniformLocation(program, "u_color");
    const mouseLocation = gl.getUniformLocation(program, "u_mouse");

    const timeLocation = gl.getUniformLocation(program, "u_time");



    let mouseX = 0
    let mouseY = 0;

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
    });

    // Handle resizing
    function resizeCanvas() 
    {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    function drawScene(time) {
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.useProgram(program);

        //Uniforms
        gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
        gl.uniform4f(colorLocation, 1.0, 1.0, 0.0, 0.8);
        gl.uniform2f(mouseLocation, mouseX, mouseY);
        gl.uniform1f(timeLocation, time * 0.001);

        gl.drawArrays(gl.POINTS, 0, particleCount);
        

        requestAnimationFrame(drawScene);
    }

    requestAnimationFrame(drawScene);
}

function createShader(gl, type, source) 
{
    var shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compilation error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}

function createProgram(gl, vertexShader, fragmentShader) 
{
    var program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error("Program link error:", gl.getProgramInfoLog(program));
        gl.deleteProgram(program);
        return null;
    }
    return program;
}

main();