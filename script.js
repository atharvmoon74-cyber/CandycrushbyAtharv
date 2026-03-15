const board = document.getElementById("game")

const width = 8

let squares = []

let score = 0
let moves = 30

const scoreDisplay = document.getElementById("score")
const movesDisplay = document.getElementById("moves")
const highScoreDisplay = document.getElementById("highScore")

const popSound = document.getElementById("popSound")
const comboSound = document.getElementById("comboSound")

const candies = ["🍒","🍋","🍇","🍊","🍎","🍓"]

let first = null
let gameFinished = false

// HIGH SCORE
let highScore = localStorage.getItem("atharvHighScore") || 0
highScoreDisplay.innerHTML = highScore

// RANDOM CANDY
function randomCandy(){
return weightedCandy()
}

// CREATE BOARD
function createBoard(){

board.innerHTML=""
squares=[]

for(let i=0;i<width*width;i++){

let square=document.createElement("div")

square.classList.add("candy")

square.dataset.id=i

square.innerHTML=""

square.addEventListener("click",selectCandy)

addSwipe(square)

board.appendChild(square)

squares.push(square)

}

removeStartingMatches()
generateBalancedBoard()

}

// PREVENT START MATCHES
function removeStartingMatches(){

for(let i=0;i<61;i++){

let c=squares[i].innerHTML

if(c==squares[i+1].innerHTML && c==squares[i+2].innerHTML){
squares[i].innerHTML=randomCandy()
}

}

}

// SELECT
function selectCandy(){

if(gameFinished) return

if(!first){
first=this
return
}

swap(first,this)
first=null

}

// SWAP
function swap(a,b){

let temp=a.innerHTML
a.innerHTML=b.innerHTML
b.innerHTML=temp

moves--

movesDisplay.innerHTML=moves

let matched=checkMatches()

if(!matched){

temp=a.innerHTML
a.innerHTML=b.innerHTML
b.innerHTML=temp

moves++
movesDisplay.innerHTML=moves

}

}

// MATCH CHECK
function checkMatches(){

let found=false

// ROW
for(let i=0;i<61;i++){

let c=squares[i].innerHTML

if(c &&
c==squares[i+1].innerHTML &&
c==squares[i+2].innerHTML){

destroy([i,i+1,i+2])
found=true

}

}

// COLUMN
for(let i=0;i<48;i++){

let c=squares[i].innerHTML

if(c &&
c==squares[i+8].innerHTML &&
c==squares[i+16].innerHTML){

destroy([i,i+8,i+16])
found=true

}

}

return found

}

// DESTROY
function destroy(arr){

if(!arr || arr.length==0) return

arr.forEach(i=>{
if(squares[i]){
squares[i].innerHTML=""
}
})

let gained = arr.length * 20

score += gained

scoreDisplay.innerHTML = score

popSound.currentTime=0
popSound.play()

setTimeout(drop,200)
comboBonus()
}

// DROP
function drop(){

for(let i=55;i>=0;i--){

if(squares[i+8].innerHTML==""){

squares[i+8].innerHTML=squares[i].innerHTML
squares[i].innerHTML=""

}

}

spawn()

}

// SPAWN
function spawn(){

for(let i=0;i<8;i++){

if(squares[i].innerHTML==""){

squares[i].innerHTML=randomCandy()

}

}

}

// MOBILE SWIPE
function addSwipe(el){

let startX=0
let startY=0

el.addEventListener("touchstart",e=>{

startX=e.touches[0].clientX
startY=e.touches[0].clientY

})

el.addEventListener("touchend",e=>{

let dx=e.changedTouches[0].clientX-startX
let dy=e.changedTouches[0].clientY-startY

if(Math.abs(dx)>Math.abs(dy)){

let target

if(dx>0) target=squares[+el.dataset.id+1]
else target=squares[+el.dataset.id-1]

if(target) swap(el,target)

}

})

}

// CONFETTI
function confetti(){

for(let i=0;i<80;i++){

let c=document.createElement("div")

c.className="confetti"

c.innerHTML="🎉"

c.style.left=Math.random()*100+"vw"

document.body.appendChild(c)

setTimeout(()=>c.remove(),3000)

}

}

// POWERUPS SPAWN
function spawnPowerUps(){

if(Math.random()<0.05){

let i=Math.floor(Math.random()*squares.length)

squares[i].innerHTML="💣"

}

if(Math.random()<0.03){

let i=Math.floor(Math.random()*squares.length)

squares[i].innerHTML="🌈"

}

}

// MEGA BOMB
function megaBomb(center){

let bombArea=[

center,
center-1,
center+1,
center-8,
center+8,
center-9,
center-7,
center+7,
center+9

]

bombArea.forEach(i=>{

if(squares[i]){

squares[i].innerHTML=""

}

})

score+=60
scoreDisplay.innerHTML=score

}

// COLOR BOMB
function colorBomb(color){

for(let i=0;i<squares.length;i++){

if(squares[i].innerHTML==color){

squares[i].innerHTML=""

}

}

score+=80
scoreDisplay.innerHTML=score

}

// POWERUP CLICK
board.addEventListener("click",e=>{

if(e.target.innerHTML=="💣"){

megaBomb(Number(e.target.dataset.id))

}

if(e.target.innerHTML=="🌈"){

colorBomb("🍒")

}

})

// WIN SCREEN
function showWinScreen(){

if(gameFinished) return
gameFinished=true

const win=document.createElement("div")

win.id="winScreen"

win.innerHTML=`

<div class="winBox">

<h1>🎉 CONGRATULATIONS! 🎉</h1>

<h2>Your Score: ${score}</h2>

<button onclick="restartGame()">🔁 Restart</button> <button onclick="quitGame()">❌ Quit</button>

</div>
`

document.body.appendChild(win)
showStars()

}

// GAME LOOP
setInterval(()=>{

let matched=checkMatches()

if(matched) drop()

spawnPowerUps()

if(score>highScore){

highScore=score
localStorage.setItem("atharvHighScore",score)
highScoreDisplay.innerHTML=score

}

if(score>=1000 && !gameFinished){

confetti()
showWinScreen()

}

if(moves<=0 && !gameFinished){

comboSound.play()
confetti()

alert("Game Over! Score: "+score)
adjustDifficulty()
restart()
if(!hasPossibleMove()){
generateBalancedBoard()
}
}

},400)


// MENU
document.getElementById("startBtn").onclick=()=>{

document.getElementById("menu").style.display="none"

createBoard()

}

// RESTART
function restart(){

score=0
moves=30

scoreDisplay.innerHTML=score
movesDisplay.innerHTML=moves

gameFinished=false

createBoard()

}

document.getElementById("restart").onclick=restart

function restartGame(){
location.reload()
}

function quitGame(){

document.getElementById("winScreen").remove()

alert("Thanks for playing Atharv Candy Crush 🍬")

}
/* ================================
ATHARV ULTRA ADDON PATCH
Striped + Wrapped + Combos + Levels
================================ */

/* ================================
STRIPED CANDY SYSTEM
================================ */

function spawnStripedCandy(index){

if(!squares[index]) return

squares[index].innerHTML="🍭"
squares[index].classList.add("striped")

}

function activateStriped(index){

let row=Math.floor(index/width)
let start=row*width

for(let i=start;i<start+width;i++){

if(squares[i]){
squares[i].innerHTML=""
}

}

score+=100
scoreDisplay.innerHTML=score

comboExplosion()

}

/* ================================
WRAPPED CANDY SYSTEM
================================ */

function spawnWrappedCandy(index){

if(!squares[index]) return

squares[index].innerHTML="🧨"
squares[index].classList.add("wrapped")

}

function activateWrapped(index){

let area=[
index,
index-1,index+1,
index-width,index+width,
index-width-1,index-width+1,
index+width-1,index+width+1
]

area.forEach(i=>{

if(squares[i]){
squares[i].innerHTML=""
}

})

score+=120
scoreDisplay.innerHTML=score

comboExplosion()

}

/* ================================
COMBO EXPLOSION EFFECT
================================ */

function comboExplosion(){

for(let i=0;i<20;i++){

let fx=document.createElement("div")

fx.innerHTML=["💥","✨","⚡","💎"][Math.floor(Math.random()*4)]

fx.style.position="fixed"
fx.style.left=Math.random()*100+"vw"
fx.style.top=Math.random()*100+"vh"

fx.style.fontSize="30px"

fx.style.animation="fall 1s linear"

document.body.appendChild(fx)

setTimeout(()=>fx.remove(),1000)

}

comboSound.currentTime=0
comboSound.play()

}

/* ================================
SPECIAL MATCH DETECTOR
================================ */

function checkSpecialMatches(){

// 4 MATCH → STRIPED

for(let i=0;i<60;i++){

let c=squares[i].innerHTML

if(c &&
c==squares[i+1].innerHTML &&
c==squares[i+2].innerHTML &&
c==squares[i+3].innerHTML){

spawnStripedCandy(i)

}

}

// 5 MATCH → WRAPPED

for(let i=0;i<59;i++){

let c=squares[i].innerHTML

if(c &&
c==squares[i+1].innerHTML &&
c==squares[i+2].innerHTML &&
c==squares[i+3].innerHTML &&
c==squares[i+4].innerHTML){

spawnWrappedCandy(i)

}

}

}

/* ================================
ACTIVATE SPECIALS
================================ */

board.addEventListener("click",e=>{

let id=Number(e.target.dataset.id)

if(e.target.classList.contains("striped")){

activateStriped(id)

}

if(e.target.classList.contains("wrapped")){

activateWrapped(id)

}

})

/* ================================
LEVEL MAP SYSTEM
================================ */

let currentLevel=1

function nextLevel(){

currentLevel++

moves=30+(currentLevel*5)

score=0

alert("Level "+currentLevel+" Start!")

restart()

}

/* ================================
LEVEL TARGET
================================ */

function checkLevelProgress(){

let target=1000+(currentLevel*500)

if(score>=target){

confetti()

setTimeout(()=>{

alert("Level "+currentLevel+" Complete!")

nextLevel()

},800)

}

}

/* ================================
LEVEL CHECK LOOP
================================ */

setInterval(()=>{

checkSpecialMatches()
checkLevelProgress()

},800)

/* ================================
MOBILE EXPORT GUIDE
================================ */

console.log(
"To export as APK: Install Apache Cordova and run 'cordova build android'"
)
/* ================================
TIMED BOMB SYSTEM
================================ */

function spawnTimedBomb(){

if(Math.random()<0.04){

let i=Math.floor(Math.random()*squares.length)

squares[i].innerHTML="💣"

squares[i].dataset.timer=5

}

}

function updateBombs(){

squares.forEach(s=>{

if(s.innerHTML=="💣"){

let t=s.dataset.timer

t--

s.dataset.timer=t

if(t<=0){

alert("💥 Bomb exploded! Game Over")

restart()

}

}

})

}

setInterval(()=>{

spawnTimedBomb()
updateBombs()

},4000)
/* ================================
STAR RATING
================================ */

function getStars(){

if(score>=2000) return "⭐⭐⭐"
if(score>=1500) return "⭐⭐"
if(score>=1000) return "⭐"

return ""

}

function showStars(){

let stars=getStars()

let starBox=document.createElement("div")

starBox.innerHTML="Stars: "+stars

starBox.style.position="fixed"
starBox.style.top="10px"
starBox.style.left="10px"

document.body.appendChild(starBox)

}
/* ================================
HINT SYSTEM
================================ */

function showHint(){

let i=Math.floor(Math.random()*squares.length)

squares[i].style.boxShadow="0 0 20px yellow"

setTimeout(()=>{

squares[i].style.boxShadow=""

},1500)

}

setInterval(()=>{

if(Math.random()<0.3) showHint()

},6000)
/* ================================
CASCADE COMBO
================================ */

let combo=0

function comboBonus(){

combo++

score+=combo*50

scoreDisplay.innerHTML=score

}

function resetCombo(){

combo=0

}
/* ================================
SMART BOARD GENERATION
================================ */

function generateBalancedBoard(){

for(let i=0;i<squares.length;i++){

let candy

do{

candy=randomCandy()

}while(

(i%width>=2 &&
squares[i-1].innerHTML===candy &&
squares[i-2].innerHTML===candy)

||

(i>=width*2 &&
squares[i-width].innerHTML===candy &&
squares[i-width*2].innerHTML===candy)

)

squares[i].innerHTML=candy

}

}
/* ================================
MOVE DIFFICULTY BALANCER
================================ */

function adjustDifficulty(){

let minMoves=15
let maxMoves=40

if(score<300 && moves<minMoves){

moves=minMoves
movesDisplay.innerHTML=moves

}

if(score>1500 && moves>maxMoves){

moves=maxMoves
movesDisplay.innerHTML=moves

}

}
/* ================================
CANDY PROBABILITY SYSTEM
================================ */

const candyWeights = [

{type:"🍒",weight:20},
{type:"🍋",weight:20},
{type:"🍇",weight:18},
{type:"🍊",weight:18},
{type:"🍎",weight:12},
{type:"🍓",weight:12}

]

function weightedCandy(){

let total=0

candyWeights.forEach(c=>total+=c.weight)

let r=Math.random()*total

for(let c of candyWeights){

if(r<c.weight) return c.type

r-=c.weight

}

}
/* ================================
VALID MOVE CHECK
================================ */

function hasPossibleMove(){

for(let i=0;i<squares.length;i++){

let right=squares[i+1]
let down=squares[i+width]

if(right){

let temp=squares[i].innerHTML
squares[i].innerHTML=right.innerHTML
right.innerHTML=temp

if(checkMatches()){

right.innerHTML=squares[i].innerHTML
squares[i].innerHTML=temp

return true

}

right.innerHTML=squares[i].innerHTML
squares[i].innerHTML=temp

}

}

return false

}

