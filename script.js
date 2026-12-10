const btnAbrir = document.querySelector('#Abrir');
const btnCerrar = document.querySelector('#Cerrar');
const superior = document.querySelector('.superior');
const mensaje = document.querySelector('.mensaje');
const corazon = document.querySelector('.bx');

btnAbrir.addEventListener('click', () => {
    const ElementoSuperior = document.querySelector('.superior');
    ElementoSuperior.classList.add("abrir-superior"); 

    const h1=document.querySelector('h1');
    const p=document.querySelector('.sorpresa');
    h1.style.transform = "translateY(-170px)";
    p.style.transform = "translateY(-170px)";
    h1.style.transition = "transform 0.8s ease-in-out";
    p.style.transition = "transform 0.8s ease-in-out";

    const ElementoCorazon = document.querySelector('.bx');
    ElementoCorazon.classList.add("bx-rotada");

    setTimeout(() => {
      const ElementoMensaje = document.querySelector('.mensaje');
    ElementoMensaje.classList.add("abrir-mensaje");

    ElementoSuperior.style.zIndex = "-1";

    }, 800);
        
   });
   btnCerrar.addEventListener('click', () => {
    
    const ElementoSuperior = document.querySelector('.superior');
    const ElementoMensaje = document.querySelector('.mensaje');
    ElementoMensaje.classList.remove("abrir-mensaje");
    

    setTimeout(() => {
        const h1=document.querySelector('h1');
    const p=document.querySelector('.sorpresa');
    h1.style.transform = "translateY(0px)";
    p.style.transform = "translateY(0px)";
    

    const ElementoCorazon = document.querySelector('.bx');
    ElementoCorazon.classList.remove("bx-rotada");
      

    ElementoSuperior.style.zIndex = 0;
    ElementoSuperior.classList.remove("abrir-superior"); 

    }, 800);
        
   });
