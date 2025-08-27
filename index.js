import express from 'express'
import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'

dotenv.config()


const app = express()
const port = 3333
const secret = process.env.SECRET

let users = []
let id = 1

app.use(express.json())
app.use(express.static('public')); // serve files from /public

function authenticateToken(req,res,next){
    const authHeader = req.headers["authorization"]
    const token = authHeader && authHeader.split(" ")[1]  //authHeader && → ensures authHeader exists (avoids error if header missing)

    if (!token){
        res.status(401).json({message : 'no token provided'})
    }

    else{                       //verify token

        jwt.verify(token , secret , (err,user)=>{
            if(err){
                res.status(403).json({message : "invalid token"})
            }
            else{
                req.user = user
                next()
            }
            
        })
    }
}




app.post('/register' , (req,res)=>{

    const {username , password} = req.body
    const newUser = {id : id++ , username : username , password : password , movies : []} // movies must be initialized as an empty array
    users.push(newUser)
    res.status(201).json({
        id : newUser.id, 
        username :newUser.username,

    })
})

app.post('/login' , (req,res)=>{
    const {username , password} =req.body
    const user = users.find(i=>i.username == username && i.password ==password)

    if (!user){
        res.status(400).json({message : "user not found"})
    }
    else {                                               // use return keyword if not using else. otherwise function might continue running
      

      const token = jwt.sign(
        { id : user.id , username : user.username},
    secret,
{expiresIn : "1h"})

        res.json({message : "welcome" , username , token})  //If key name === variable name → use shorthand.
                                                            //If key name ≠ variable name → write full key: value.
  }
});

app.get('/userdatas',(req,res)=>{
    res.json(users)
})

app.post('/movies', authenticateToken , (req,res)=>{
    const user = users.find(u=>u.id ==req.user.id)     // find the logged user
    const {title , language  } = req.body

    const newMovie = {
        id : Date.now() ,
        title : title ,
        language : language ,
        watched : false
    
    }

    user.movies.push(newMovie)
    res.status(201).json(newMovie)
} ) 

app.get('/movies',authenticateToken , (req,res)=>{    // get all movies
    const user = users.find(u=>u.id == req.user.id)

    if (!user){
        return res.status(404).json({message : "user not found"})
    }
    res.json(user.movies)
}  )

// updation
app.put('/movies/:id', authenticateToken, (req, res) => {   //update a movie
    const user = users.find(u => u.id === req.user.id)
    if (!user) {
        return res.status(404).json({ message: "user not found" })
    }

    const movie = user.movies.find(m => m.id == req.params.id)
    if (!movie) {
        return res.status(404).json({ message: "movie not found" })
    }

    const { title, language, watched } = req.body
    if (title) movie.title = title
    if (language) movie.language = language
    if (watched !== undefined) movie.watched = watched

    res.json(movie)
})

app.delete('/movies/:id', authenticateToken, (req, res) => {
    const user = users.find(u => u.id === req.user.id)

    if (!user) {
        return res.status(404).json({ message: "user not found" })
    }

    const movieId = parseInt(req.params.id)
    const movieIndex = user.movies.findIndex(m => m.id === movieId)

    if (movieIndex === -1) {
        return res.status(404).json({ message: "movie not found" })
    }

    user.movies.splice(movieIndex, 1)  // remove 1 item at index
    res.json({ message: "movie deleted successfully" })
})

app.get('/',(req,res)=>{
    res.send('working');
})


app.listen(port , ()=>{
    console.log(`server running on ${port}`);
    
})