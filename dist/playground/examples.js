const examples = [
  {id:'max', title:'Maximum of two numbers', args:[42,180], code:`#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ max x y }
{
    if x < y {
        y
    } else {
        x
    }
}`},
  {id:'spend',title:'Spend a balance',args:[100,30],code:`#[total]
pub fn spend(balance: u8, price: u8) -> u8
    requires { price ≤ balance }
    ensures { result + price ≡ balance }
{
    balance - price
}`},
  {id:'distance',title:'Absolute difference',args:[90,28],code:`#[total]
pub fn distance(a: u8, b: u8) -> u8
    ensures {
        (a + result ≡ b) ⊎ (b + result ≡ a)
    }
{
    if a < b {
        b - a
    } else {
        a - b
    }
}`},
  {id:'half',title:'Halve an even number',args:[86],code:`#[total]
pub fn half(even: u8) -> u8
    requires { even % 2 ≡ 0 }
    ensures { result + result ≡ even }
{
    even / 2
}`},
  {id:'broken',title:'Broken maximum',args:[14,170],broken:true,code:`#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ max x y }
{
    if x < y {
        x
    } else {
        x
    }
}`},
  {id:'double',title:'Overflow error',args:[150],broken:true,code:`#[total]
pub fn double(n: u8) -> u8
    ensures { result ≡ n + n }
{
    n + n
}`},
  {id:'hello',title:'Hello world',args:[],code:`#[unconfined]
fn main() {
    println!("Hello, world!");
}`}
]
if (typeof module !== 'undefined') module.exports=examples
