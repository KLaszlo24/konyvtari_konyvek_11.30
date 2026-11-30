import { useEffect, useState } from "react"
import type { Konyvek } from "./type/type"
import 'bootstrap/dist/css/bootstrap.min.css'

function App() {
    const [books, setBooks] = useState<Konyvek[]>([])
   

    const [title, setTitle] = useState<string>("")
    const [author, setAuthor] = useState<string>("")
    const [year, setYear] = useState<number>(0)
    const [category, setCategory] = useState<string>("Fantasy")
    const [isAvailable, setIsAvailable] = useState<boolean>(true)
    const [rating, setRating] = useState<number>(1)
    const [coverColor, setCoverColor] = useState<string>("#2E8B57")
 
    useEffect(() => {
        const getBooks = async () => {
            try {
                const response = await fetch('http://localhost:3000/konyvek')
 
                if (!response.ok) {
                    throw new Error("Hiba az adatok lekérése során!")
                }
 
                const data: Konyvek[] = await response.json()
                setBooks(data)
            } catch (error) {
                console.log(error)
            }
        }
 
        getBooks()
    }, [])

     function handleValtozas(
        id: number,
        mezo: keyof Konyvek,
        ertek: string | number | boolean
    ) {
        setBooks((elozo) =>
            elozo.map((book) =>
                book.id === id
                    ? { ...book, [mezo]: ertek }
                    : book
            )
        )
    }

    async function handleMentes(book: Konyvek) {
        try {
            const response = await fetch("http://localhost:3000/konyvek/" + book.id,
                {
                    method: "PUT",
                    headers: { "Content-type": "application/json" },
                    body: JSON.stringify(book)
                }
            )
 
            if (!response.ok) {
                throw new Error("A mentés nem sikerült")
            }
 
            const mentettKonyv: Konyvek = await response.json()
 
            setBooks((elozo) =>
                elozo.map((b) =>
                    b.id === mentettKonyv.id
                        ? mentettKonyv
                        : b
                )
            )
 
            alert("A könyv mentése sikerült")
        } catch (err) {
            console.log(err)
            alert("A könyv mentése nem sikerült")
        }
    }

    async function handleKonyvFelvetel(e) {
        e.preventDefault()
 
        const ujKonyv = {
            title: title,
            author: author,
            year: year,
            category: category,
            isAvailable: isAvailable,
            rating: rating,
            coverColor: coverColor
        }
 
        try {
            const valasz = await fetch("http://localhost:3000/konyvek", {
                method: "POST",
                headers: { "Content-type": "application/json" },
                body: JSON.stringify(ujKonyv)
            })
 
            if (!valasz.ok) {
                throw new Error("A könyv felvétele nem sikerült!")
            }
 
            const konyv: Konyvek = await valasz.json()
 
            setBooks((elozo) => [...elozo, konyv])
 
            setTitle("")
            setAuthor("")
            setYear(0)
            setCategory("Fantasy")
            setIsAvailable(true)
            setRating(1)
            setCoverColor("#2E8B57")
 
        } catch (err) {
            console.log(err)
            alert("A könyv felvétele nem sikerült!")
        }
    }

  return (
    <>
      <h1>Könyvtári könyvek</h1>

      <div className="row">
        {books.map((book)=>(
          <div className="container" key={book.id}>
            <div className="card h-100">
              <div className="card-header text-white" style={{backgroundColor: book.coverColor}}>
                <h5>{book.title}</h5>

                {book.rating >= 4.8 && (
                  <span className="badge bg-warning text-dark">Népszerű</span>
                )}
              </div>

              <div className="card-body">
                <label>Cím: </label>
                <input type="text" className="form-control" value={book.title}
                onChange={(e)=>handleValtozas(book.id, "title", e.target.value)} />
                <label>Szerző: </label>
                <input type="text" className="form-control" value={book.author}
                onChange={(e)=>handleValtozas(book.id, "author", e.target.value)} />
                <label>Év: </label>
                <input type="number" className="form-control" value={book.year}
                onChange={(e)=>handleValtozas(book.id, "year", Number(e.target.value))} />
                <label>Kategória: </label>
                 {[
                    "Fantasy",
                    "Sci-fi",
                    "Krimi",
                    "Történelmi",
                    "Mese",
                    "Regény"
                    ].map((kategoria) => (
                      <div className="form-check" key={kategoria}>
                          <input className="form-check-input" type="radio" name={"kategoria" + book.id}
                          checked={book.category === kategoria}
                          onChange={() =>handleValtozas(book.id, "category", kategoria)}
                          />
                          <label className="form-check-label">{kategoria}</label>
                      </div>
                  ))}

                  <br />

                  <div className="form-check">
                    <input type="checkbox" checked={book.isAvailable}
                    onChange={(e)=> handleValtozas(book.id, "isAvailable", e.target.value)} />

                    <label className="form-check-label">Kölcsönözhető</label>
                  </div>

                  <br />

                  <label>Értékelés: {book.rating}</label>
                  <input type="range" className="form-range" step={0.1} min={1} max={5} value={book.rating}
                  onChange={(e)=> handleValtozas(book.id, "rating" , Number(e.target.value))}  />
                  <label>Borító színe: </label>
                  <input type="color" className="form-control form-control-color mb-3 " value={book.coverColor}
                  onChange={(e)=> handleValtozas(book.id, "coverColor" , e.target.value)}  />

                  <hr />

                  {book.isAvailable ? (
                    <span className="text-success fw-bold">Kölcsönözhető</span>
                  ) : (
                    <span className="text-danger fw-bold">Kikölcsönözve</span>
                  )
                }
              </div>

              <div className="card-footer">
                <button className="btn btn-success w-100" onClick={()=> handleMentes(book)}>Mentés</button>
              </div>
            </div>
          </div>
        ))}
      </div>







      <h2>Új könyv felvétele</h2>
      <form onSubmit={handleKonyvFelvetel}>

        <label htmlFor="input_title">Könyv címe: </label>
        <input type="text" id="input_title" className="form-control" value={title} 
        onChange={(e)=> setTitle(e.target.value)}/>

         <br />

      <label htmlFor="input_author">Szerző: </label>
      <input type="text" id="input_author" className="form-control" value={author} 
        onChange={(e)=> setAuthor(e.target.value)}/>

         <br />

      <label htmlFor="input_year">Év: </label>
      <input type="number" id="input_year" className="form-control" value={year} 
        onChange={(e)=> setYear(Number(e.target.value))}/>

        <br />
          <label>Kategória: </label>
                 {[
                    "Fantasy",
                    "Sci-fi",
                    "Krimi",
                    "Történelmi",
                    "Mese",
                    "Regény"
                    ].map((kategoria) => (
                      <div className="form-check" key={kategoria}>
                          <input className="form-check-input" type="radio" name={"Ujkategoria"}
                          checked={category === kategoria}
                          onChange={() =>setCategory(kategoria)}
                          />
                          <label className="form-check-label">{kategoria}</label>
                      </div>
                  ))}

          <br />

          <div className="form-check">
            <input type="checkbox"  checked={isAvailable} 
            onChange={(e)=> setIsAvailable(e.target.checked)} />
            <label className="form-check-label">Kölcsönözhető</label>
          </div>

          <br />

          <label>Értékelés: {rating}</label>
          <input type="range" className="form-range" step={0.1} min={1} max={5} value={rating}
          onChange={(e)=> setRating(Number(e.target.value))} />

          <br />

          <label>Borító színe: </label>
          <input type="color" className="form-control form-control-color mb-3" value={coverColor} 
          onChange={(e)=> setCoverColor(e.target.value)}/>

          <br />

          <button type="submit" className="btn btn-primary">Felvétel</button>

      </form>

     
    </>
  )
}

export default App
