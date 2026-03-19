const express = require('express');
const mysql = require('mysql2');

const app = express();

const port = 3000;
const host = 'localhost';

app.use(express.json());
app.use(express.urlencoded({extended:true}));

//figyel
app.listen(port,host,()=>{
    console.log(`A szerver fut a http://${host}:${port} porton!`)
})

//teszt
app.get('/',(req,res)=>{
    res.send('Fut a szerver!')
})

//kapcsolat az adatbázissal
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'penzugyek'
}); 

//adatbázis teszt
app.get('/teszt',(req,res)=>{
    connection.query('SELECT 1',(err)=>{
        if (err){
            console.error('Adatbázis hiba!',err)
            return res.status(500).send('Nem sikerült kapcsolódni az adatbázishoz!')
        }
        res.send('Az adatbázis működik!')
    });
});

//bevétel hozzáadása
app.post('/bevetel',(req,res)=>{
    const {forras,osszeg} = req.body;
    if(!forras||!osszeg){
        return res.status(400).json({error:"minden mezőt tölts ki!"});
    }
    connection.query('INSERT INTO bevetel (Forras,Osszeg) VALUES (?,?)',[forras,osszeg],
    (err,result)=>{
        if(err){
            console.error(err)
            return res.status(500).json({
                error:"Adatbázis hiba!"
            });
        }
        return res.status(201).json({
            message:"Bevétel rögzítve!"
        });
    });
});

//kiadás hozzáadása
app.post('/kiadas',(req,res)=>{
    const {kategoria,leiras,osszeg,datum} = req.body;
    if(!kategoria||!osszeg||!datum){
        return res.status(400).json({error:"Minden mezőt tölts ki!"});
    }
    connection.query('INSERT INTO kiadas (Kategoria,Leiras,Osszeg,Datum) VALUES (?,?,?,?)',[kategoria,leiras,osszeg,datum],
    (err,result)=>{
        if(err){
            console.error(err)
            return res.status(500).json({
                error:"Adatbázis hiba!"
            });
        }
        return res.status(201).json({
            message:"Kiadás rögzítve!"
        });
    });
});

//kiadasok listája
app.get('/kiadasok',(req,res) => {
    connection.query('SELECT * FROM kiadas ORDER BY Datum DESC',(err,result) => {
        if (err) {
            return res.status(500).json({error:"Hiba a lekérdezés során!"});
        }
        res.json(result)
    })
});

//teljes bevétel
app.get('/osszbevetel',(req,res) => {
    connection.query('SELECT SUM(Osszeg) AS osszBevetel FROM bevetel',(err,result) => {
        if (err) {
            return res.status(500).json({error:"Hiba a lekérdezés során!"});
        }
        const be = result[0].osszBevetel || 0;
        res.json(be)
    })
});

//teljes kiadás
app.get('/osszkiadas',(req,res) => {
    connection.query('SELECT SUM(Osszeg) AS osszKiadas FROM kiadas',(err,result) => {
        if (err) {
            return res.status(500).json({error:"Hiba a lekérdezés során!"});
        }
        const ki = result[0].osszKiadas || 0;
        res.json(ki)
    })
});

//bevételek törlése
app.delete('/beveteltorol',(req,res) => {
    connection.query('DELETE FROM bevetel',(err,result) => {
        if (err) {
            return res.status(500).json({error:"Hiba a lekérdezés során!"});
        }
        res.json({message:"A bevétel tábla ürítve!"})
    });
});

//kiadasok törlése
app.delete('/kiadastorol',(req,res) => {
    connection.query('DELETE FROM kiadas',(err,result) => {
        if (err) {
            return res.status(500).json({error:"Hiba a lekérdezés során!"});
        }
        res.json({message:"A kiadas tábla ürítve!"})
    });
})
