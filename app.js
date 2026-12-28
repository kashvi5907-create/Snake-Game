const board = document.querySelector(".grid");
const startButton = document.querySelector(".btn-start");
const mainPage = document.querySelector(".modal");
const endPage = document.querySelector(".modal2");
const restartButton = document.querySelector(".btn-restart");

const scoreElement = document.querySelector("#score");
const highScoreElement = document.querySelector("#high-score");
const timeElement = document.querySelector("#time");

const endScore = document.querySelector(".scores .score span");
const endHighScore = document.querySelector(".scores .high-score span");

let score = 0;
let highScore = localStorage.getItem("highScore") || 0;
let time = `00:00`;

highScoreElement.innerText = highScore;

let blockHeight = 30;
let blockWidth = 30;

let blocks = [];


let rows = Math.floor(board.clientHeight/blockHeight);
let cols = Math.floor(board.clientWidth/blockWidth);

for(let i=0; i<rows; i++){
    for(let j=0; j<cols; j++){
        let block = document.createElement("div");
        block.classList.add("box");
        board.appendChild(block);
        blocks[`${i},${j}`] = block;
        // block.innerText = `${i},${j}`;
    }
}

//
let randomRow = Math.floor(Math.random()*rows)+1;
let randomCol = Math.floor(Math.random()*cols)+1;
console.log(`${randomRow}-${randomCol}`);
while(!(randomCol+2<cols)){
    randomRow = Math.floor(Math.random()*rows)+1;
    randomCol = Math.floor(Math.random()*cols)+1;
}


let snakes = [
    {x:randomRow,y:randomCol},
    {x:randomRow,y:randomCol+1},
    {x:randomRow,y:randomCol+2}
]
render(snakes);

let randomFoodRow = null;
let randomFoodCol = null;

function checkIfSpawnedOnBody(){
    let spawnedOnBody = false; 
    for(segment of snakes){
        if(randomFoodRow==segment.x && randomFoodCol==segment.y){
            spawnedOnBody=true;
            break;
        }
    }
    return spawnedOnBody;
}

function spawnFood(){
    randomFoodRow = Math.floor(Math.random()*rows)+1;
    randomFoodCol = Math.floor(Math.random()*cols)+1;
    // if food is spawned outside boundaries then respawn
    while(randomFoodRow<0 || randomFoodRow>=rows || randomFoodCol<0 || randomFoodCol>=cols){
        randomFoodRow = Math.floor(Math.random()*rows)+1;
        randomFoodCol = Math.floor(Math.random()*cols)+1;
    }

    // if food is spawned on snakes body then also respawn
    while(checkIfSpawnedOnBody()){
        randomFoodRow = Math.floor(Math.random()*rows)+1;
        randomFoodCol = Math.floor(Math.random()*cols)+1;
    }

    blocks[`${randomFoodRow},${randomFoodCol}`].classList.add("food");
}
spawnFood();

function render(arr){
    arr.forEach(element => {
        blocks[`${element.x},${element.y}`].classList.add("fill");
    });
}

let direction = "left";
let prevDirection = null;
document.addEventListener("keydown",(event)=>{
    if(event.key == "ArrowRight"){
        prevDirection = direction;
        direction = "right";
    }
    else if(event.key=="ArrowUp"){
        prevDirection = direction;
        direction="up";
    }
    else if(event.key=="ArrowLeft"){
        prevDirection = direction;
        direction="left";
    }
    else if(event.key=="ArrowDown"){
        prevDirection = direction;
        direction="down";
    }
})

let timeIntervalID = null;
startButton.addEventListener("click",()=>{
    mainPage.classList.add("hidden");
    intervalID = setInterval(()=>{
        let head = null;
        if(direction=="left"){
            head = {x:snakes[0].x, y:snakes[0].y-1};
        }
        else if(direction=="right"){
            head = {x:snakes[0].x, y:snakes[0].y+1};
        }
        else if(direction=="down"){
            head = {x:snakes[0].x+1, y:snakes[0].y};
        }
        else if(direction=="up"){
            head = {x:snakes[0].x-1, y:snakes[0].y};
        }

        for(let i=1; i<snakes.length; i++){
            if(head.x==snakes[i].x && head.y==snakes[i].y){
                endPage.classList.remove("hidden");
                endScore.innerText = score;
                endHighScore.innerText = highScore;
                clearInterval(intervalID);
                restartButton.addEventListener("click",()=>{
                    mainPage.classList.remove("hidden");
                    endPage.classList.add("hidden");
                    window.location.reload();
                })
                break;
            }
        }

        // wall collide logic
        if(head.x<0 || head.x>=rows || head.y<0 || head.y>=cols) {
            endPage.classList.remove("hidden");
            endScore.innerText = score;
            endHighScore.innerText = highScore;
            restartButton.addEventListener("click",()=>{
                clearInterval(intervalID);
                mainPage.classList.remove("hidden");
                endPage.classList.add("hidden");
                window.location.reload();
            })
        }

        // food consume logic
        if(head.x==randomFoodRow && head.y==randomFoodCol){
            score += 10;
            scoreElement.innerText = score;

            if(score>highScore){
                highScore = score;
                highScoreElement.innerText = highScore;
                localStorage.setItem("highScore", highScore.toString());
            }
            consumedFood();
        }

        snakes.forEach((segment)=>{
            blocks[`${segment.x},${segment.y}`].classList.remove("fill");
        })
        snakes.unshift(head);
        snakes.pop();

        render(snakes);

    },100);

    timeIntervalID = setInterval(()=>{
        let [min,sec] = time.split(":").map(Number);
        sec += 1;
        if(sec==59){
            min=1;
            sec=0;
        }
        time = `${min}:${sec}`;
        timeElement.innerText = time;
    },1000);
})

function consumedFood(){
    blocks[`${randomFoodRow},${randomFoodCol}`].classList.remove("food");
    let last_coord = {x:snakes[snakes.length-1].x, y:snakes[snakes.length-1].y};
    if(direction=="left"){
        let toAdd = {x:last_coord.x, y:last_coord.y+1};
        snakes.push(toAdd);
        render(snakes);
    }
    else if(direction=="right"){
        let toAdd = {x:last_coord.x, y:last_coord.y-1};
        snakes.push(toAdd);
        render(snakes);
    }
    else if(direction=="up"){
        let toAdd = {x:last_coord.x-1, y:last_coord.y};
        snakes.push(toAdd);
        render(snakes);
    }
    else if(direction=="down"){
        let toAdd = {x:last_coord.x+1, y:last_coord.y};
        snakes.push(toAdd);
        render(snakes);
    }
    spawnFood();
}