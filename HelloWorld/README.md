# HelloWorld WebGL

This is the initial project in CSC 3770 Computer Graphics. This project is our first look at WebGL and its syntax. In this project we will draw a red triangle to the canvas.

## The Code

A lot of the code that we are going to write for this program is just setting up the state and therefore is boilerplate code which we will eventually move to a separate file to make it less crowded.

## Vertex Shader

```
#version 300 es
 
// an attribute is an input (in) to a vertex shader.
in vec4 a_position;
 
// all shaders have a main function
void main() 
{
  // gl_Position is a special variable a vertex shader
  gl_Position = a_position;
}
```

## Fragment Shader

```
#version 300 es
 
// fragment shaders don't have a default precision so we need to set this explicitly
precision highp float;
 
// we need to declare an output for the fragment shader
out vec4 outColor;
 
void main() 
{
  outColor = vec4(1, 0, 0, 1);
}
```

The output value for our fragment shader is a vec4 which values describe a color. The 4 values are our red, green, blue, and alpha or RGBA. By setting the red value to 1 our triangle will be red with full opacity.

## Shaders in JavaScript

Our shader code will live inside our JavaScript file as string literals so we can send them to WebGL.

```
var vertexShaderSource = `#version 300 es

// an attribute is an input (in) to a vertex shader.
in vec4 a_position;

// all shaders have a main function
void main() 
{
  // gl_Position is a special variable a vertex shader
  gl_Position = a_position;
}
`;

var fragmentShaderSource = `#version 300 es

// fragment shaders don't have a default precision so we need to set this explicitly
precision highp float;

// we need to declare an output for the fragment shader
out vec4 outColor;

void main() 
{
  outColor = vec4(1, 0, 0, 1);
}
`;
```

## WebGL Rendering Context

We need to create a canvas HTML element and then tell the JavaScript where to find the element so that we can set the WebGL2RenderingContext.

__HTML__

```
	<canvas id="c"></canvas>
```

__JavaScript__
```
  var canvas = document.querySelector("#c");
  var gl = canvas.getContext("webgl2");
  if (!gl) 
  {
    return;
  }
```

## WebGL Program

We first need to create a function that will create and compile our shaders.

```
function createShader(gl, type, source) 
{
  var shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  var success = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
  if (success) 
  {
    return shader;
  }
 
  console.log(gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
}
```

We call this function to create the __Vertex__ and __Fragment__ shader.

```
var vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
var fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
```

Next we need to link the shaders together into a __program__.

```
function createProgram(gl, vertexShader, fragmentShader) 
{
  var program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  var success = gl.getProgramParameter(program, gl.LINK_STATUS);
  if (success) 
  {
    return program;
  }
 
  console.log(gl.getProgramInfoLog(program));
  gl.deleteProgram(program);
}
```

Finally we call this function.

```
var program = createProgram(gl, vertexShader, fragment Shader);
```

Now that we have a GLSL program running on the GPU we need to supply it with our inputs. For this program we only have one input which is `a_position`, our attribute in the vertex shader. We need to first find the location of the attribute.

```
 var positionAttributeLocation = gl.getAttribLocation(program, "a_position");
```

Attributes get data from buffers so we need to create one.

```
var positionBuffer = gl.createBuffer();
```

WebGL lets us manipulate many WebGL resources on global bind points. You can think of bind points as internal global variables inside WebGL. First you bind a resource to a bind point. Then, all other functions refer to the resource through the bind point. So, let's bind the position buffer.

```
gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
```

We can now put the data in the buffer by referencing the bind point. The data in this case are the vertices of the triangle.

```
var positions = [
  0, 0,
  0, 0.5,
  0.7, 0,
];
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
```

WebGL needs strongly typed data so `new Float32Array(positions)` creates a new array of 32 bit floating point numbers and copies the values from positions. `gl.bufferData` then copies the data to the `positionBuffer` on the GPU.

`gl.STATIC_DRAW` tells WebGL how the data will be used. In this case we are telling WebGL to optimize based on the idea that our data will not change often.

Now that the data is in the buffer, we need to tell the attribute how to retrieve the data from the buffer. We need to create a __Vertex Array Object__ which is a collection of attribute state.

```
var vao = gl.createVertexArray();
```

Then we need to make it the current vertex array so that all of the attribute settings apply to the set of attribute state.

```
gl.bindVertexArray(vao);
```

Finally we can setup the attributes in the vertex array. We first need to turn on the attribute.

```
gl.enableVertexAttribArray(positionAttributeLocation);
```

Then we specify how to pull the data out.

```
var size = 2;          // 2 components per iteration
var type = gl.FLOAT;   // the data is 32bit floats
var normalize = false; // don't normalize the data
var stride = 0;        // 0 = move forward size * sizeof(type) each iteration to get the next position
var offset = 0;        // start at the beginning of the buffer
gl.vertexAttribPointer(positionAttributeLocation, size, type, normalize, stride, offset);
```

A hidden part of `gl.vertexAttribPointer` is that it binds the current `ARRAY_BUFFER` to the attribute. In other words now this attribute is bound to `positionBuffer`. That means we're free to bind something else to the `ARRAY_BUFFER` bind point. The attribute will continue to use `positionBuffer`.

The point of view of our GLSL vertex shader the a_position attribute is a `vec4`. `vec4` is a 4 float value. In JavaScript you could think of it something like `a_position = {x: 0, y: 0, z: 0, w: 0}`. Above we set `size = 2`. Attributes default to `0, 0, 0, 1` so this attribute will get its first 2 values (x and y) from our buffer. The z, and w will be the default 0 and 1 respectively.

Before we draw we should resize the canvas to match the display size. Every canvas has 2 sizes. The size of its drawingbuffer. This is how many pixels are in the canvas. The second size is the size the canvas is displayed. CSS determines the size the canvas is displayed. If we don't resize the canvas our image may be blurry as the browser will stretch the image to fill the canvas.

```
function resizeCanvasToDisplaySize(canvas, multiplier) 
{
    multiplier = multiplier || 1;
    const width  = canvas.clientWidth  * multiplier | 0;
    const height = canvas.clientHeight * multiplier | 0;
    if (canvas.width !== width ||  canvas.height !== height) 
    {
      canvas.width  = width;
      canvas.height = height;
      return true;
    }
    return false;
  }
  ```

  Then we call it.

  ```
  resizeCanvasToDisplaySize(gl.canvas);
  ```

  We need to let the viewport know that we have updated the canvas size so it knows how to convert from __clip space__ to __screen space__.

  ```
  gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
  ```

  Before we run our program we need to clear the canvas.

 ```
gl.clearColor(0, 0, 0, 0);
gl.clear(gl.COLOR_BUFFER_BIT);
```

Now we tell WebGL to use our program.

```
gl.useProgram(program);
```

And then what data to supply to the attributes.

```
gl.bindVertexArray(vao);
```

Finally we tell WebGL to run our GLSL program.

```
var primitiveType = gl.TRIANGLES;
var offset = 0;
var count = 3;
gl.drawArrays(primitiveType, offset, count);
```

Because the count is 3 this will execute our vertex shader 3 times. The first time `a_position.x` and `a_position.y` in our vertex shader attribute will be set to the first 2 values from the positionBuffer. The 2nd time `a_position.xy` will be set to the 2nd two values. The last time it will be set to the last 2 values.

Because we set `primitiveType` to `gl.TRIANGLES`, each time our vertex shader is run 3 times WebGL will draw a triangle based on the 3 values we set `gl_Position` to. No matter what size our canvas is those values are in clip space coordinates that go from -1 to 1 in each direction.

Because our vertex shader is simply copying our positionBuffer values to `gl_Position` the triangle will be drawn at clip space coordinates.

Converting from clip space to screen space if the canvas size happened to be 400x300 we'd get something like this

clip space | screen space
----------:|-------------
0,0        | 200, 150
0, 0.5     | 200, 225
0.7, 0     | 340, 150

WebGL will now render that triangle. For every pixel it is about to draw WebGL will call our fragment shader. Our fragment shader just sets `outColor` to `1, 0, 0.5, 1`. Since the Canvas is an 8bit per channel canvas that means WebGL is going to write the values `[255, 0, 127, 255]` into the canvas.

Source - WebGL2Fundamentals.org