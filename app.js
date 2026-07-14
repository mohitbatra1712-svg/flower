
const videoElement = document.querySelector(".input_video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const flowers = {};

class Petal{

constructor(x,y){

this.x=x;
this.y=y;

this.vx=(Math.random()-0.5)*2;
this.vy=Math.random()*2+1;

this.size=Math.random()*6+4;
this.life=100;
}

update(){

this.x+=this.vx;
this.y+=this.vy;
this.life--;
}

draw(){

ctx.fillStyle="rgba(255,105,180,.8)";

ctx.beginPath();
ctx.arc(this.x,this.y,this.size,0,Math.PI*2);
ctx.fill();
}
}

let petals=[];

function spawnPetals(x,y){

for(let i=0;i<10;i++){

petals.push(new Petal(x,y));

}
}

function drawFlower(x,y,growth){

const stemLength=80*growth;

ctx.strokeStyle="#43a047";
ctx.lineWidth=5;

ctx.beginPath();
ctx.moveTo(x,y+stemLength);
ctx.lineTo(x,y);
ctx.stroke();

const petalRadius=15*growth;

for(let i=0;i<8;i++){

const angle=i*Math.PI/4;

const px=x+Math.cos(angle)*18*growth;
const py=y+Math.sin(angle)*18*growth;

ctx.fillStyle="#ff69b4";

ctx.beginPath();
ctx.arc(px,py,petalRadius,0,Math.PI*2);
ctx.fill();
}

ctx.fillStyle="yellow";

ctx.beginPath();
ctx.arc(x,y,10*growth,0,Math.PI*2);
ctx.fill();
}

function fingerOpen(hand,tip,pip){

return hand[tip].y < hand[pip].y;
}

function onResults(results){

ctx.clearRect(0,0,canvas.width,canvas.height);

if(results.multiHandLandmarks){

results.multiHandLandmarks.forEach(hand=>{

const fingers=[
[8,6],
[12,10],
[16,14],
[20,18]
];

fingers.forEach((finger,index)=>{

if(fingerOpen(hand,finger[0],finger[1])){

const point=hand[finger[0]];

const x=(1-point.x)*canvas.width;
const y=point.y*canvas.height;

const id=index+"_"+Math.round(x);

if(!flowers[id]){

flowers[id]=0;
spawnPetals(x,y);

}

flowers[id]=Math.min(
flowers[id]+0.05,
1
);

drawFlower(
x,
y,
flowers[id]
);

}
});

});
}

petals.forEach((p,i)=>{

p.update();
p.draw();

if(p.life<=0){

petals.splice(i,1);

}
});
}

const hands=new Hands({
locateFile:file=>
`https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({

maxNumHands:2,
modelComplexity:1,
minDetectionConfidence:0.7,
minTrackingConfidence:0.7

});

hands.onResults(onResults);

const camera=new Camera(videoElement,{

onFrame:async()=>{

await hands.send({
image:videoElement
});

},

width:1280,
height:720

});

camera.start();