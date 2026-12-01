class Movie {
    #title;
    constructor(title, rating) {
        this.#title = title;
        this.rating = rating;
    }

    print() {
        console.log(`title: ${this.rating}\nrating: ${this.#title}`);
    }
}

const movie = new Movie("Naruto: The Last Movie", 10);
movie.print();
