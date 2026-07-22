import Header from "./Header";
import Sidebar from "./Sidebar";

export default function DashboardShell({

children

}:{

children:React.ReactNode

}){

return(

<div
className="
min-h-screen
bg-gradient-to-br
from-slate-950
via-slate-900
to-blue-950
text-white
"
>

<Header/>

<div
className="
flex
"
>

<Sidebar/>

<main
className="
flex-1
p-8
overflow-auto
"
>

{children}

</main>

</div>

</div>

)

}
