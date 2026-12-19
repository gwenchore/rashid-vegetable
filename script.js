const search = document.getElementById("search");
const productList = document.getElementById("products");
const profiles = document.getElementById("profiles");
const select = document.getElementById("product");
const form = document.getElementById("request");
const result = document.getElementById("result");
const draft = document.getElementById("draft");
let category = "all";

function phoneLink(farmer) {
    const number = farmer.phone.replaceAll(" ", "");
    return '<a href="tel:' + number + '">' + farmer.phone + '</a>';
}

function showProducts() {
    productList.innerHTML = "";
    const keyword = search.value.trim().toLowerCase();

    for (let i = 0; i < products.length; i++) {
        const item = products[i];
        const farmer = farmers[item.farmer];
        const words = item.name + " " + item.khmer + " " + farmer.name;
        const matches = category === "all" || item.category === category;

        if (matches && words.toLowerCase().includes(keyword)) {
            productList.innerHTML += `
                <article>
                    <img src="images/${item.photo}.jpg" alt="${item.name}" loading="lazy">
                    <h3>${item.name}</h3>
                    <span lang="km">${item.khmer}</span>
                    <p>${farmer.name}<br>${phoneLink(farmer)}</p>
                    <a href="#contact" onclick="chooseProduct(${i})">Ask the farmer →</a>
                </article>`;
        }
    }

    if (productList.children.length === 0) {
        productList.textContent = "No matches. Try another name or category.";
    }
}

search.oninput = showProducts;
for (const button of document.querySelectorAll("#filters button")) {
    button.onclick = function () {
        document.querySelector("#filters .active").classList.remove("active");
        button.classList.add("active");
        category = button.value;
        showProducts();
    };
}

function showFarmers() {
    for (let i = 0; i < farmers.length; i++) {
        const farmer = farmers[i];
        profiles.innerHTML += `
            <article>
                <img src="images/${farmer.photo}.jpg" alt="${farmer.crops}">
                <h3>${farmer.name}</h3>
                <p>${farmer.crops}<br>${phoneLink(farmer)}</p>
                <a href="#contact" onclick="chooseFarmer(${i})">Contact farmer →</a>
            </article>`;
    }
}

// The dropdown has the same order as the products array.
for (const item of products) {
    select.add(new Option(item.name + " · " + item.khmer));
}

function chooseProduct(index) {
    select.selectedIndex = index;
    const farmer = farmers[products[index].farmer];
    document.getElementById("recipient").textContent = farmer.name;
    document.getElementById("phone").innerHTML = phoneLink(farmer);
    result.hidden = true;
}

function chooseFarmer(id) {
    for (let i = 0; i < products.length; i++) {
        if (products[i].farmer === id) {
            chooseProduct(i);
            break;
        }
    }
}

select.onchange = function () {
    chooseProduct(select.selectedIndex);
};

form.oninput = function () {
    result.hidden = true;
};

form.onsubmit = function (event) {
    event.preventDefault();
    const item = products[select.selectedIndex];
    const farmer = farmers[item.farmer];
    const buyer = document.getElementById("buyer").value.trim();
    const reply = document.getElementById("reply").value.trim();
    const amount = document.getElementById("amount").value.trim();
    const note = document.getElementById("note").value.trim();

    draft.value = `Hello ${farmer.name}, I'm ${buyer}.
I'd like to buy ${amount} of ${item.name} (${item.khmer}).
What is the price and when can I pick it up?
${note}
Please contact me at ${reply}.`;
    result.hidden = false;
    document.getElementById("status").textContent = "";
    result.scrollIntoView({ block: "nearest" });
};

document.getElementById("copy").onclick = async function () {
    const status = document.getElementById("status");
    try {
        await navigator.clipboard.writeText(draft.value);
        status.textContent = "Copied. Paste it into your messaging app.";
    } catch {
        draft.select();
        status.textContent = "Use your device’s Copy command.";
    }
};

showProducts();
showFarmers();
chooseProduct(0);
