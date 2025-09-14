"use strict";

var vertexShaderSource = `#version 300 es
in vec2 a_position;
in vec2 a_texCoord;
uniform vec2 u_resolution;
out vec2 v_texCoord;
void main() {
    vec2 zeroToOne = a_position / u_resolution;
    vec2 zeroToTwo = zeroToOne * 2.0;
    vec2 clipSpace = zeroToTwo - 1.0;
    gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
    v_texCoord = a_texCoord;
}
`;

//grayscale fragement shader
var fragmentShaderSource1 = `#version 300 es
precision highp float;
uniform sampler2D u_image;
in vec2 v_texCoord;
out vec4 outColor;
void main() {
    vec4 color = texture(u_image, v_texCoord);
    float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
    outColor = vec4(vec3(gray), color.a);
}
`;

//horrors beyond comprehention fragement shader
var fragmentShaderSource2 = `#version 300 es
precision highp float;
uniform sampler2D u_image;
in vec2 v_texCoord;
out vec4 outColor;

void main() {
    vec4 color = texture(u_image, v_texCoord);

    //"random" colors, deal with it
    vec3 color1 = vec3(1.0, 0.0, 0.0); //red
    vec3 color2 = vec3(0.0, 1.0, 0.0); //green
    vec3 color3 = vec3(0.0, 0.0, 1.0); //blue
    vec3 color4 = vec3(1.0, 1.0, 0.0); //yellow
    vec3 color5 = vec3(0.0, 1.0, 1.0); //cyan
    vec3 color6 = vec3(1.0, 0.0, 1.0); //magenta

    //gray calculation
    float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));

    //assign each to a color range
    if (gray < 0.2) {
        outColor = vec4(color1, color.a); //0.0 - 0.2
    } else if (gray < 0.4) {
        outColor = vec4(color2, color.a); //0.2 - 0.4
    } else if (gray < 0.6) {
        outColor = vec4(color3, color.a); //0.4 - 0.6
    } else if (gray < 0.8) {
        outColor = vec4(color4, color.a); //0.6 - 0.8
    } else if (gray < 0.9) {
        outColor = vec4(color5, color.a); //0.8 - 0.9
    } else {
        outColor = vec4(color6, color.a); //0.9 - 1.0
    }
}
`;

/*
colors from image fragment shader
technically works, but it looks horrifying
however, I really dont want to spend another 30 minutes balancing the colors so im leaving it
*/
var fragmentShaderSource3 = `#version 300 es
precision highp float;
uniform sampler2D u_image;
in vec2 v_texCoord;
out vec4 outColor;

void main() {
    vec4 color = texture(u_image, v_texCoord);

    //6 random colors from ms paint
    vec3 color1 = vec3(196.0 / 255.0, 153.0 / 255.0, 108.0 / 255.0);
    vec3 color2 = vec3(135.0 / 255.0, 120.0 / 255.0, 101.0 / 255.0);
    vec3 color3 = vec3(126.0 / 255.0, 88.0 / 255.0, 49.0 / 255.0);
    vec3 color4 = vec3(120.0 / 255.0, 78.0 / 255.0, 28.0 / 255.0);
    vec3 color5 = vec3(196.0 / 255.0, 183.0 / 255.0, 164.0 / 255.0);
    vec3 color6 = vec3(177.0 / 255.0, 46.0 / 255.0, 51.0 / 255.0);

    //gray calc
    float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));

    if (gray < 0.2) {
        outColor = vec4(color1, color.a); // Range 0.0 - 0.2
    } else if (gray < 0.4) {
        outColor = vec4(color2, color.a); // Range 0.2 - 0.4
    } else if (gray < 0.6) {
        outColor = vec4(color3, color.a); // Range 0.4 - 0.6
    } else if (gray < 0.8) {
        outColor = vec4(color4, color.a); // Range 0.6 - 0.8
    } else if (gray < 0.9) {
        outColor = vec4(color5, color.a); // Range 0.8 - 0.9
    } else {
        outColor = vec4(color6, color.a); // Range 0.9 - 1.0
    }
}
`;

var image = new Image();
image.src = "Cat.jpg";
image.onload = function () {
    render(image);
}

function render(image) {
    var canvas = document.querySelector("#c");
    var gl = canvas.getContext("webgl2");
    if (!gl) {
        return;
    }

    //create shader & progs for each 
    var vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    var fragmentShader1 = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource1);
    var fragmentShader2 = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource2);
    var fragmentShader3 = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource3);

    var program1 = createProgram(gl, vertexShader, fragmentShader1);
    var program2 = createProgram(gl, vertexShader, fragmentShader2);
    var program3 = createProgram(gl, vertexShader, fragmentShader3);

    //get attrb for each
    var positionAttributeLocation = gl.getAttribLocation(program1, "a_position");
    var texCoordAttributeLocation = gl.getAttribLocation(program1, "a_texCoord");

    var resolutionUniformLocation1 = gl.getUniformLocation(program1, "u_resolution");
    var imageUniformLocation1 = gl.getUniformLocation(program1, "u_image");

    var resolutionUniformLocation2 = gl.getUniformLocation(program2, "u_resolution");
    var imageUniformLocation2 = gl.getUniformLocation(program2, "u_image");

    var resolutionUniformLocation3 = gl.getUniformLocation(program3, "u_resolution");
    var imageUniformLocation3 = gl.getUniformLocation(program3, "u_image");

    var vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    var positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.enableVertexAttribArray(positionAttributeLocation);
    var size = 2;
    var type = gl.FLOAT;
    var normalize = false;
    var stride = 0;
    var offset = 0;
    gl.vertexAttribPointer(positionAttributeLocation, size, type, normalize, stride, offset);

    var texCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        0.0, 0.0,
        1.0, 0.0,
        0.0, 1.0,
        0.0, 1.0,
        1.0, 0.0,
        1.0, 1.0
    ]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(texCoordAttributeLocation);
    gl.vertexAttribPointer(texCoordAttributeLocation, size, type, normalize, stride, offset);


    //I have no idea what these do but got it to work through blind trial and error
    var texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

    resizeCanvasToDisplaySize(gl.canvas);
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);

    var primitiveType = gl.TRIANGLES;
    var count = 6;

    //grayscale draw
    gl.useProgram(program1);
    gl.uniform2f(resolutionUniformLocation1, gl.canvas.width, gl.canvas.height);
    gl.uniform1i(imageUniformLocation1, 0);
    setRectangle(gl, 0, 0, image.width, image.height);
    gl.drawArrays(primitiveType, 0, count);

    //6 color posterizer draw
    gl.useProgram(program2);
    gl.uniform2f(resolutionUniformLocation2, gl.canvas.width, gl.canvas.height);
    gl.uniform1i(imageUniformLocation2, 0);
    setRectangle(gl, image.width, 0, image.width, image.height);
    gl.drawArrays(primitiveType, 0, count);

    //color data from image draw
    gl.useProgram(program3);
    gl.uniform2f(resolutionUniformLocation3, gl.canvas.width, gl.canvas.height);
    gl.uniform1i(imageUniformLocation3, 0);
    setRectangle(gl, 0, image.height, image.width, image.height);
    gl.drawArrays(primitiveType, 0, count);
}

// Fill the buffer with the values that define a rectangle.
function setRectangle(gl, x, y, width, height) {
    var x1 = x;
    var x2 = x + width;
    var y1 = y;
    var y2 = y + height;
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        x1, y1,
        x2, y1,
        x1, y2,
        x1, y2,
        x2, y1,
        x2, y2,
    ]), gl.STATIC_DRAW);
}
