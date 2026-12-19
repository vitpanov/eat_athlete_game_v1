import type {Metadata} from "next";
import "./globals.css";
export const metadata:Metadata={
 title:"Съедобная атлетика · Мировой тур",
 description:"Тренируй триатлета, проходи гонки и собери шесть рецептов для клубного кафе. Играй в одиночку или вдвоём по ссылке.",
 icons:{icon:"/favicon.svg"}
};
export const viewport={width:"device-width",initialScale:1,viewportFit:"cover",themeColor:"#030a16"};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="ru"><body>{children}</body></html>
}
