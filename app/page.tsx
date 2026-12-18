import Features from "@/components/home/Features";
import Footer from "@/components/home/Footer";
import Landing from "@/components/home/Landing";
import Nav from "@/components/home/Nav";
import Numbers from "@/components/home/Numbers";
import Reviews from "@/components/home/Reviews";

export default function Home() {
  return (
    <>
      <Nav />
      <Landing />
      <Features />
      <Reviews />
      <Numbers />
      <Footer />
    </>
  );
}
