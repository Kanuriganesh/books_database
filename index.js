const express = require("express")
const path = require("path")
const {open} = require("sqlite")
const sqlite3 = require("sqlite3") 
const dbpath = path.join(__dirname,"backend.db")
const app = express()
app.use(express.json())
let db = null 

const initlizingDBAndServer= async()=>{
   try{
     db =await open({
        filename:dbpath,    
        driver:sqlite3.Database
     })  
     app.listen(3000,()=>{
         console.log("This server is running at http://localhost:3000")
     })
   } 
   catch(err){
     console.log(err.msg)
   }
} 
initlizingDBAndServer()   
//1 post adding the book  
app.post("/books/" , async(req,res)=>{ 
    console.log("Hello")
     const userRequestDetails = req.body;  
     console.log(userRequestDetails)
     const {title, authorId, publishedYear, availableCopies}  = userRequestDetails; 
     try{
         const insertingData =`
           insert into books (title, authorId, publishedYear, availableCopies)  
           values('${title}', ${authorId}, ${publishedYear}, ${availableCopies})
         `  
         const dbResponse = await db.run(insertingData) 
         res.send(dbResponse)
         console.log(dbResponse)
     }
     catch(err){
         console.log(err.message) 
         res.status(500).send(err.message)
     }
})  
//2 Get all the books from the dataBase 
app.get("/books/" , async(req,res)=>{
     try{
          const gettingBooksFromDatabase = `
            select 
            DISTINCT title AS BookName 
            from 
            books
          `   
          const dbResponse = await db.all(gettingBooksFromDatabase)
          res.send(dbResponse)
     } 
     catch(err){
         res.status(400).send(err.message)
     }
})  

//3 Getting specific details of a book 
app.get("/books/:id/" , async(req,res)=>{
     const {id} = req.params
     try{
         const gettingSpecificBook =`
           select  
           * 
           from 
           books 
           where 
           id = ${id}
         ` 
         const dbResponse = await db.get(gettingSpecificBook)
         res.send(dbResponse)
     } 
     catch(err){
         res.status(400).send(err.message)
     }
})  

//PUT /books/:id → Update book details nothing but updating the specific book 
app.put("/books/:id", async(req,res)=>{
    const {id} = req.params;  
    const {title,authorId,publishedYear,availableCopies} = req.body;
    try{ 
         const updatingTheSpecifiBook =`
           update 
           books 
           set   
           title='${title}' , 
           authorId = ${authorId} ,
           publishedYear = ${publishedYear}, 
           availableCopies = ${availableCopies} 
           where 
           id = ${id}
         ` 
         const dbResponse = await db.run(updatingTheSpecifiBook)   
         console.log(dbResponse)
         res.send(dbResponse)
    } 
    catch(err){
         res.status(400).send(err.message)
    }
})   

// DELETE AN item of book from the database 
app.delete("/books/:id/" , async(req,res)=>{
     const {id} = req.params; 
     try{
         const deletingTheItem = `
            delete 
            from 
            books 
            where 
            id = ${id}
          
         ` 
         const dbResponse = await db.run(deletingTheItem)
         res.send("Successfully Deleted")
     } 
     catch(err){
         console.log(err.message)
     }
})  


//adding the new author to the database 
app.post("/authors/" , async(req,res)=>{
     const authorsData = req.body;  
     const {name, bio, birthYear} = authorsData
     try{
         const addingNewAuthor =`
           insert into authors (name , bio , birthYear)
           values(
            
             '${name}' , '${bio}', ${birthYear}
           )
         
         ` 
         const dbResponse = await db.run(addingNewAuthor)
         res.send(dbResponse)
     } 
     catch(err){
         res.status(400).send(err.message)
     }
})

// Getting all the users from the database 
app.get("/authors/" , async(req,res)=>{
     try{
         const gettingAllTheUsers=`
           select 
           * 
           from 
           authors 
         
          
         ` 
         const dbResponse = await db.all(gettingAllTheUsers)
         res.send(dbResponse)
     } 
     catch(err){
         res.status(400).send(err.message)
     }
})  


//POST /borrow → Borrow a book (bookId, borrowerName, borrowDate)
app.post("/borrow/" , async(req,res)=>{
   try{
      const {bookId, borrowerName,borrowDate,returnDate} = req.body; 
      const BookPresence = `
         select 
         * 
         from 
         books 
         where 
         id d= ${bookId}
      ` 
      if(BookPresence !== undefined){
           const updateBooks=`
             update 
             books 
             set 
             availableCopies = ${availableCopies - 1}
           ` 
           const dbResponse =await db.run(updateBooks)
      }      
      const insertData = `
            insert into borrowers(bookId, borrowerName,borrowDate,returnDate)
            values(${bookId}, '${borrowerName}', '${borrowDate}','${returnDate}')
           ` 
           const insertResponse = await db.run(insertData)
           res.send(insertResponse)
   } 
    catch(err){
         res.status(400).send(err.message)
      }
})